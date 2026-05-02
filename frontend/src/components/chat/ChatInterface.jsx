import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, FileText, MessageSquare, Send, Sparkles, User } from 'lucide-react';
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
    const scrollToBottom = (behavior = "auto") => {
        const container = messagesContainerRef.current;

        if (!container) {
            return;
        }

        container.scrollTo({
            top: container.scrollHeight,
            behavior,
        });
    };

    useEffect(() => {
        let isMounted = true;

        const fetchChatHistory = async () => {
            try {
                setInitialLoading(true);
                const response = await aiService.getChatHistory(documentId);

                if (isMounted) {
                    setHistory(response.data || []);
                }
            } catch (error) {
                console.error('Failed to fetch chat history:', error);

                if (isMounted) {
                    setHistory([]);
                }
            } finally {
                if (isMounted) {
                    setInitialLoading(false);
                }
            }
        };

        fetchChatHistory();

        return () => {
            isMounted = false;
        };
    }, [documentId]);

    useEffect(() => {
        let isMounted = true;

        const fetchSuggestedQuestions = async () => {
            try {
                setSuggestionsLoading(true);
                const response = await aiService.getSuggestedQuestions(documentId);

                if (isMounted) {
                    setSuggestedQuestions((response.data || []).slice(0, 4));
                }
            } catch (error) {
                console.error('Failed to fetch suggested questions:', error);

                if (isMounted) {
                    setSuggestedQuestions([]);
                }
            } finally {
                if (isMounted) {
                    setSuggestionsLoading(false);
                }
            }
        };

        fetchSuggestedQuestions();

        return () => {
            isMounted = false;
        };
    }, [documentId]);

    useEffect(() => {
        scrollToBottom(initialLoading ? "auto" : "smooth");
    }, [history, initialLoading]);

    const sendMessage = async (content, options = {}) => {
        const trimmedMessage = content.trim();

        if (!trimmedMessage || loading) {
            return;
        }

        const { clearInput = false } = options;
        const userMessage = { role: 'user', content: trimmedMessage, timestamp: new Date() };

        setHistory(prev => [...prev, userMessage]);

        if (clearInput) {
            setMessage('');
        }

        setLoading(true);

        try {
            const response = await aiService.chat(documentId, userMessage.content);
            const assistantMessage = {
                role: 'assistant',
                content: response.data.answer,
                timestamp: new Date(),
                relevantChunks: response.data.relevantChunks
            };
            setHistory(prev => [...prev, assistantMessage]);
            if (response.data.learningProgress && onLearningProgressChange) {
                onLearningProgressChange(response.data.learningProgress);
            }
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage = {
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date()
            };
            setHistory(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const appendAssistantMessage = (content) => {
        setHistory((prev) => [
            ...prev,
            {
                role: 'assistant',
                content,
                timestamp: new Date(),
            },
        ]);
    };

    const appendUserMessage = (content) => {
        setHistory((prev) => [
            ...prev,
            {
                role: 'user',
                content,
                timestamp: new Date(),
            },
        ]);
    };

    const handleQuickAction = async (action) => {
        if (loading || activeQuickAction) {
            return;
        }

        setActiveQuickAction(action);

        try {
            if (action === 'summary') {
                appendUserMessage('Summarize this document.');
                const response = await aiService.generateSummary(documentId);
                appendAssistantMessage(response?.summary || 'I could not generate a summary right now.');

                if (response?.learningProgress && onLearningProgressChange) {
                    onLearningProgressChange(response.learningProgress);
                }
            }

            if (action === 'concepts') {
                await sendMessage('Explain the key concepts in this document in a simple way.');
            }

            if (action === 'highlights') {
                await sendMessage('Highlight the most important points from this document as concise bullet points.');
            }

        } catch (error) {
            console.error('Quick action error:', error);
            appendAssistantMessage('Sorry, I could not complete that action right now. Please try again.');
        } finally {
            setActiveQuickAction(null);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        await sendMessage(message, { clearInput: true });
    };

    const handleSuggestedQuestionClick = async (question) => {
        await sendMessage(question);
    };

    const renderAssistantAvatar = () => (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-blue-600 shadow-lg shadow-indigo-500/25">
            <Sparkles className="h-5 w-5 text-white" strokeWidth={2} />
        </div>
    );

    const renderUserAvatar = () => {
        if (user?.profileImage) {
            return (
                <img
                    src={user.profileImage}
                    alt={user?.username || 'User'}
                    className="h-10 w-10 shrink-0 rounded-2xl object-cover shadow-sm"
                />
            );
        }

        return (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/25">
                <User className="h-4 w-4" strokeWidth={2.4} />
            </div>
        );
    };

    const renderMessage = (msg, index) => {
        const isUser = msg.role === 'user';
        return (
            <div key={index} className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : ''}`}>
                {!isUser && (
                    renderAssistantAvatar()
                )}
                <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
                    isUser
                        ? 'bg-linear-to-br from-indigo-600 to-blue-600 text-white rounded-br-md'
                        : 'bg-white border border-slate-200/60 text-slate-800 rounded-bl-md'
                }`}>
                    {isUser ? (
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                    ) : (
                        <div className="prose prose-sm max-w-none prose-slate prose-p:leading-relaxed">
                            <MarkdownRenderer content={msg.content} />
                        </div>
                    )}
                </div>
                {isUser && (
                    renderUserAvatar()
                )}
            </div>
        );
    };

    if (initialLoading) {
        return (
            <div className={`surface-card flex h-full min-h-[400px] flex-col items-center justify-center ${isSidebarVariant ? 'p-6' : ''}`}>
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-100 to-blue-100">
                    <MessageSquare className="w-7 h-7 text-indigo-600" strokeWidth={2} />
                </div>
                <Spinner />
                <p className="text-sm text-slate-500 mt-3 font-medium">Loading chat history...</p>
            </div>
        );
    }

    const quickActions = [
        { key: 'summary', label: 'Summarize this document', icon: FileText },
        { key: 'concepts', label: 'Explain key concepts', icon: Sparkles },
        { key: 'highlights', label: 'Highlight important points', icon: Sparkles },
    ];

    return (
        <div className={`surface-card flex w-full flex-col overflow-hidden ${isSidebarVariant ? 'min-h-[720px]' : 'min-h-[430px]'}`}>
            {isSidebarVariant && (
                <div className="border-b border-slate-200 px-5 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/20">
                            <Sparkles className="h-5 w-5" strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold text-indigo-700">AI Assistant</h3>
                            <p className="text-sm text-slate-500">Ask anything about this document.</p>
                        </div>
                    </div>
                </div>
            )}

            <div
                ref={messagesContainerRef}
                className={`flex-1 overflow-y-auto bg-[linear-gradient(180deg,#fbfcff_0%,#ffffff_100%)] ${isSidebarVariant ? 'p-4' : 'p-6'}`}
            >
                {history.length === 0 ? (
                    <div className={`flex h-full flex-col ${isSidebarVariant ? 'justify-start' : 'items-center justify-center text-center'}`}>
                        {isSidebarVariant ? (
                            <div className="space-y-4">
                                <div className="rounded-[24px] border border-slate-200 bg-white px-5 py-6 shadow-sm">
                                    <p className="text-lg font-semibold text-slate-900">
                                        Hi {user?.username || 'there'}! <span className="inline-block">👋</span>
                                    </p>
                                    <p className="mt-2 text-sm text-slate-500">
                                        How can I help you with this document?
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    {quickActions.map((action) => (
                                        <button
                                            key={action.key}
                                            type="button"
                                            onClick={() => handleQuickAction(action.key)}
                                            disabled={loading || Boolean(activeQuickAction)}
                                            className="flex w-full items-center justify-between rounded-[22px] border border-slate-200 bg-white px-4 py-4 text-left shadow-sm transition hover:border-indigo-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                                    <action.icon className="h-4 w-4" strokeWidth={2.2} />
                                                </div>
                                                <span className="text-sm font-semibold text-slate-900">{action.label}</span>
                                            </div>
                                            <ArrowRight className="h-4 w-4 text-slate-400" strokeWidth={2.2} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-100 to-blue-100 shadow-lg shadow-indigo-500/10">
                                    <MessageSquare className="w-8 h-8 text-indigo-600" strokeWidth={2} />
                                </div>
                                <h3 className="mb-2 text-base font-semibold text-slate-900">Start a conversation</h3>
                                <p className="text-sm text-slate-500">
                                    Ask me anything about the document.
                                </p>
                            </>
                        )}
                    </div>
                ) : (
                    history.map(renderMessage)
                )}
                {loading && (
                    <div className="flex items-center gap-3 my-4">
                        {renderAssistantAvatar()}
                        <div className="flex items-center gap-2 px-4 py-3 rounded-2xl rounded-bl-md bg-white border border-slate-200/60 shadow-sm">
                            <div className="flex gap-1">
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="border-t border-slate-200/60 bg-white p-5">
                {!isSidebarVariant && (suggestionsLoading || suggestedQuestions.length > 0) && (
                    <div className="mb-4">
                        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
                            <Sparkles className="h-4 w-4 text-indigo-500" strokeWidth={2.2} />
                            <span>Suggested questions</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {suggestionsLoading
                                ? Array.from({ length: 4 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="h-11 animate-pulse rounded-xl border border-slate-200/70 bg-slate-100/80"
                                    />
                                ))
                                : suggestedQuestions.map((question) => (
                                    <button
                                        key={question}
                                        type="button"
                                        onClick={() => handleSuggestedQuestionClick(question)}
                                        disabled={loading}
                                        className="min-h-[44px] rounded-2xl border border-indigo-200/70 bg-indigo-50/70 px-3 py-2 text-left text-sm font-medium text-indigo-900 transition-all duration-200 hover:border-indigo-300 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {question}
                                    </button>
                                ))}
                        </div>
                    </div>
                )}
                <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                    <input
                        type="text"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={isSidebarVariant ? 'Ask anything about this document...' : 'Ask a follow-up question...'}
                        className="soft-input flex-1"
                        disabled={loading || Boolean(activeQuickAction)}
                    />
                    <button
                        type="submit"
                        disabled={loading || Boolean(activeQuickAction) || !message.trim()}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-700 hover:to-blue-700 disabled:cursor-not-allowed disabled:opacity-50 active:scale-95"
                    >
                        <Send className="w-5 h-5" strokeWidth={2} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;

