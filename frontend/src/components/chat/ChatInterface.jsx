import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, FileText, MessageSquare, Send, Sparkles, User, Zap } from 'lucide-react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import aiService from '../../services/aiService';
import { useAuth } from '../../context/AuthContext';
import Spinner from '../common/Spinner';
import MarkdownRenderer from '../common/MarkdownRenderer';

const ChatInterface = ({ onLearningProgressChange, variant = 'page', onNavigateTab }) => {
    const { id: documentId } = useParams();
    const { user } = useAuth();
    const [history, setHistory] = useState([]);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [suggestedQuestions, setSuggestedQuestions] = useState([]);
    const [suggestionsLoading, setSuggestionsLoading] = useState(true);
    const [activeQuickAction, setActiveQuickAction] = useState(null);
    const messagesContainerRef = useRef(null);
    const isSidebarVariant = variant === 'sidebar';

    const scrollToBottom = (behavior = 'auto') => {
        const container = messagesContainerRef.current;
        if (!container) return;
        container.scrollTo({ top: container.scrollHeight, behavior });
    };

    useEffect(() => {
        let isMounted = true;
        const fetchChatHistory = async () => {
            try {
                setInitialLoading(true);
                const response = await aiService.getChatHistory(documentId);
                if (isMounted) setHistory(response.data || []);
            } catch (error) {
                console.error('Failed to fetch chat history:', error);
                if (isMounted) setHistory([]);
            } finally {
                if (isMounted) setInitialLoading(false);
            }
        };
        fetchChatHistory();
        return () => { isMounted = false; };
    }, [documentId]);

    useEffect(() => {
        let isMounted = true;
        const fetchSuggestedQuestions = async () => {
            try {
                setSuggestionsLoading(true);
                const response = await aiService.getSuggestedQuestions(documentId);
                if (isMounted) setSuggestedQuestions((response.data || []).slice(0, 4));
            } catch (error) {
                if (isMounted) setSuggestedQuestions([]);
            } finally {
                if (isMounted) setSuggestionsLoading(false);
            }
        };
        fetchSuggestedQuestions();
        return () => { isMounted = false; };
    }, [documentId]);

    useEffect(() => {
        scrollToBottom(initialLoading ? 'auto' : 'smooth');
    }, [history, initialLoading]);

    const sendMessage = async (content, options = {}) => {
        const trimmedMessage = content.trim();
        if (!trimmedMessage || loading) return;
        const { clearInput = false } = options;
        const userMessage = { role: 'user', content: trimmedMessage, timestamp: new Date() };
        setHistory(prev => [...prev, userMessage]);
        if (clearInput) setMessage('');
        setLoading(true);
        try {
            const response = await aiService.chat(documentId, userMessage.content);
            const assistantMessage = { role: 'assistant', content: response.data.answer, timestamp: new Date(), relevantChunks: response.data.relevantChunks };
            setHistory(prev => [...prev, assistantMessage]);
            if (response.data.learningProgress && onLearningProgressChange) onLearningProgressChange(response.data.learningProgress);
        } catch {
            setHistory(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', timestamp: new Date() }]);
        } finally {
            setLoading(false);
        }
    };

    const appendAssistantMessage = (content) => setHistory(prev => [...prev, { role: 'assistant', content, timestamp: new Date() }]);
    const appendUserMessage = (content) => setHistory(prev => [...prev, { role: 'user', content, timestamp: new Date() }]);

    const handleQuickAction = async (action) => {
        if (loading || activeQuickAction) return;
        setActiveQuickAction(action);
        try {
            if (action === 'summary') {
                appendUserMessage('Summarize this document.');
                const response = await aiService.generateSummary(documentId);
                appendAssistantMessage(response?.summary || 'I could not generate a summary right now.');
                if (response?.learningProgress && onLearningProgressChange) onLearningProgressChange(response.learningProgress);
            }
            if (action === 'concepts') await sendMessage('Explain the key concepts in this document in a simple way.');
            if (action === 'highlights') await sendMessage('Highlight the most important points from this document as concise bullet points.');
        } catch {
            appendAssistantMessage('Sorry, I could not complete that action right now. Please try again.');
        } finally {
            setActiveQuickAction(null);
        }
    };

    const handleSendMessage = async (e) => { e.preventDefault(); await sendMessage(message, { clearInput: true }); };
    const handleSuggestedQuestionClick = async (question) => await sendMessage(question);

    const renderAssistantAvatar = () => (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-4 w-4 text-white" strokeWidth={2} />
        </div>
    );

    const renderUserAvatar = () => {
        if (user?.profileImage) return <img src={user.profileImage} alt={user?.username || 'User'} className="h-9 w-9 shrink-0 rounded-xl object-cover" />;
        return (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-white">
                <User className="h-4 w-4" strokeWidth={2.4} />
            </div>
        );
    };

    const renderMessage = (msg, index) => {
        const isUser = msg.role === 'user';
        return (
            <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex items-end gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
            >
                {isUser ? renderUserAvatar() : renderAssistantAvatar()}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    isUser
                        ? 'bg-indigo-600 text-white rounded-br-sm shadow-lg shadow-indigo-500/20'
                        : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
                }`}>
                    {isUser ? <p>{msg.content}</p> : (
                        <div className="prose prose-sm max-w-none prose-slate">
                            <MarkdownRenderer content={msg.content} />
                        </div>
                    )}
                </div>
            </motion.div>
        );
    };

    const quickActions = [
        { key: 'summary', label: 'Summarize this document', icon: FileText },
        { key: 'concepts', label: 'Explain key concepts', icon: Sparkles },
        { key: 'highlights', label: 'Highlight important points', icon: Zap },
    ];

    if (initialLoading) {
        return (
            <div className="flex min-h-[440px] flex-col items-center justify-center gap-4 rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
                    <MessageSquare className="h-7 w-7 text-indigo-600" strokeWidth={2} />
                </div>
                <Spinner />
                <p className="text-sm font-medium text-slate-500">Loading conversation...</p>
            </div>
        );
    }

    return (
        <div className={`flex w-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/40 ${isSidebarVariant ? 'min-h-[720px]' : 'min-h-[560px]'}`}>
            {/* Header — single indigo */}
            <div className="relative overflow-hidden bg-indigo-600 px-6 py-5">
                <motion.div
                    className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/40"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                    className="pointer-events-none absolute left-1/3 -bottom-8 h-24 w-24 rounded-full bg-indigo-400/30 blur-xl"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
                <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                            <Sparkles className="h-5 w-5 text-white" strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white">AI Chat Assistant</h3>
                            <p className="text-xs text-indigo-200">Ask anything about this document</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5">
                        <motion.span
                            className="h-2 w-2 rounded-full bg-emerald-400"
                            animate={{ opacity: [1, 0.4, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        />
                        <span className="text-xs font-semibold text-white">Online</span>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto bg-slate-50/40 p-5 space-y-4">
                {history.length === 0 ? (
                    <div className={`flex h-full flex-col ${isSidebarVariant ? 'justify-start gap-4' : 'items-center justify-center text-center gap-5'}`}>
                        {isSidebarVariant ? (
                            <div className="space-y-3">
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <p className="text-base font-bold text-slate-900">Hi {user?.username || 'there'}! 👋</p>
                                    <p className="mt-1 text-sm text-slate-500">How can I help you with this document?</p>
                                </div>
                                <div className="space-y-2">
                                    {quickActions.map(action => (
                                        <motion.button key={action.key} whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}
                                            onClick={() => handleQuickAction(action.key)} disabled={loading || Boolean(activeQuickAction)}
                                            className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50/40 disabled:opacity-60">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                                    <action.icon className="h-4 w-4" strokeWidth={2} />
                                                </div>
                                                <span className="text-sm font-semibold text-slate-800">{action.label}</span>
                                            </div>
                                            <ArrowRight className="h-4 w-4 text-slate-400" />
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <>
                                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                    className="flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 shadow-lg shadow-indigo-100">
                                    <MessageSquare className="h-10 w-10 text-indigo-600" strokeWidth={2} />
                                </motion.div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">Start a conversation</h3>
                                    <p className="mt-1 text-sm text-slate-500">Ask me anything about the document.</p>
                                </div>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {quickActions.map(a => (
                                        <motion.button key={a.key} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                                            onClick={() => handleQuickAction(a.key)} disabled={loading || Boolean(activeQuickAction)}
                                            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60">
                                            <a.icon className="h-4 w-4" strokeWidth={2} />
                                            {a.label}
                                        </motion.button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    history.map(renderMessage)
                )}

                <AnimatePresence>
                    {loading && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-end gap-3">
                            {renderAssistantAvatar()}
                            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-4 py-3 shadow-sm">
                                {[0, 150, 300].map(delay => (
                                    <motion.span key={delay} className="h-2 w-2 rounded-full bg-indigo-400"
                                        animate={{ y: [0, -5, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: delay / 1000 }} />
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 bg-white px-5 py-4">
                {!isSidebarVariant && (suggestionsLoading || suggestedQuestions.length > 0) && (
                    <div className="mb-4">
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                            <Sparkles className="h-3.5 w-3.5 text-indigo-400" strokeWidth={2.2} />
                            Suggested
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {suggestionsLoading
                                ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-8 w-40 animate-pulse rounded-lg bg-slate-100" />)
                                : suggestedQuestions.map(q => (
                                    <motion.button key={q} whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
                                        onClick={() => handleSuggestedQuestionClick(q)} disabled={loading}
                                        className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-60">
                                        {q}
                                    </motion.button>
                                ))
                            }
                        </div>
                    </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                    <input
                        type="text" value={message} onChange={e => setMessage(e.target.value)}
                        placeholder={isSidebarVariant ? 'Ask anything about this document...' : 'Ask a follow-up question...'}
                        className="flex-1 rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 placeholder-slate-400 outline-none transition-all focus:border-indigo-400 focus:bg-white focus:shadow-lg focus:shadow-indigo-100/50"
                        disabled={loading || Boolean(activeQuickAction)}
                    />
                    <motion.button type="submit" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        disabled={loading || Boolean(activeQuickAction) || !message.trim()}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                        <Send className="h-4 w-4" strokeWidth={2.5} />
                    </motion.button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
