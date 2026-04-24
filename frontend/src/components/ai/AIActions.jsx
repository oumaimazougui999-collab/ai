import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Sparkles, BookOpen, Lightbulb, Volume2, Square } from "lucide-react";
import aiService from "../../services/aiService";
import toast from "react-hot-toast";
import MarkdownRenderer from "../common/MarkdownRenderer";
import Modal from "../common/Modal";

const AIActions = () => {

    const { id: documentId } = useParams();
    const [loadingAction, setLoadingAction] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState("");
    const [modalTitle, setModalTitle] = useState("");
    const [concept, setConcept] = useState("");
    const [isSpeaking, setIsSpeaking] = useState(false);
    const speechQueueRef = useRef([]);
    const activeSpeechTokenRef = useRef(0);

    const normalizeSpeechText = (text) =>
        text
            .replace(/[#*_`>-]/g, " ")
            .replace(/\[(.*?)\]\((.*?)\)/g, "$1")
            .replace(/\s+/g, " ")
            .trim();

    const splitIntoSpeechChunks = (text, maxLength = 220) => {
        const cleanedText = normalizeSpeechText(text);

        if (!cleanedText) {
            return [];
        }

        const sentences = cleanedText.match(/[^.!?]+[.!?]?/g) || [cleanedText];
        const chunks = [];
        let currentChunk = "";

        sentences.forEach((sentence) => {
            const nextSentence = sentence.trim();
            if (!nextSentence) {
                return;
            }

            if (`${currentChunk} ${nextSentence}`.trim().length <= maxLength) {
                currentChunk = `${currentChunk} ${nextSentence}`.trim();
                return;
            }

            if (currentChunk) {
                chunks.push(currentChunk);
            }

            if (nextSentence.length <= maxLength) {
                currentChunk = nextSentence;
                return;
            }

            const words = nextSentence.split(" ");
            let wordChunk = "";

            words.forEach((word) => {
                if (`${wordChunk} ${word}`.trim().length <= maxLength) {
                    wordChunk = `${wordChunk} ${word}`.trim();
                    return;
                }

                if (wordChunk) {
                    chunks.push(wordChunk);
                }

                wordChunk = word;
            });

            currentChunk = wordChunk;
        });

        if (currentChunk) {
            chunks.push(currentChunk);
        }

        return chunks;
    };

    useEffect(() => {
        return () => {
            if (typeof window !== "undefined" && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        };
    }, []);

    const stopSpeaking = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) {
            return;
        }

        activeSpeechTokenRef.current += 1;
        speechQueueRef.current = [];
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    const handleModalClose = () => {
        stopSpeaking();
        setIsModalOpen(false);
    };

    const handleReadSummary = () => {
        if (typeof window === "undefined" || !window.speechSynthesis) {
            toast.error("Text to speech is not supported in this browser.");
            return;
        }

        if (!modalContent.trim()) {
            toast.error("There is no summary to read.");
            return;
        }

        const chunks = splitIntoSpeechChunks(modalContent);
        if (!chunks.length) {
            toast.error("There is no readable summary content.");
            return;
        }

        const speechToken = activeSpeechTokenRef.current + 1;
        activeSpeechTokenRef.current = speechToken;
        speechQueueRef.current = [...chunks];
        window.speechSynthesis.cancel();

        const availableVoices = window.speechSynthesis.getVoices();
        const preferredVoice =
            availableVoices.find((voice) => voice.lang?.toLowerCase().startsWith("en")) ||
            availableVoices.find((voice) => voice.default) ||
            availableVoices[0];

        const speakNextChunk = () => {
            if (activeSpeechTokenRef.current !== speechToken) {
                return;
            }

            const nextChunk = speechQueueRef.current.shift();

            if (!nextChunk) {
                setIsSpeaking(false);
                return;
            }

            const utterance = new SpeechSynthesisUtterance(nextChunk);
            utterance.rate = 1;
            utterance.pitch = 1;
            utterance.lang = preferredVoice?.lang || "en-US";

            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            utterance.onend = () => {
                window.setTimeout(speakNextChunk, 120);
            };

            utterance.onerror = () => {
                setIsSpeaking(false);
                speechQueueRef.current = [];
                toast.error("Failed to read the summary aloud.");
            };

            window.speechSynthesis.speak(utterance);
        };

        setIsSpeaking(true);
        speakNextChunk();
    };

    const handleGenerateSummary = async () => {
        setLoadingAction("summary");
        try {
            const { summary } = await aiService.generateSummary(documentId);
            setModalTitle("Generated Summary");
            setModalContent(summary);
            setIsModalOpen(true);
        } catch (error) {
            toast.error("Failed to generate summary.");
        } finally {
            setLoadingAction(null);
        }
    };

    const handleExplainConcept = async (e) => {
        e.preventDefault();
        if (!concept.trim()) {
            toast.error("Please enter a concept to explain.");
            return;
        }
        setLoadingAction("explain");
        try {
            const { explanation } = await aiService.explainConcept(
                documentId,
                concept
            );
            setModalTitle(`Explanation of "${concept}"`);
            setModalContent(explanation);
            setIsModalOpen(true);
            setConcept("");
        } catch (error) {
            toast.error("Failed to explain concept.");
        } finally {
            setLoadingAction(null);
        }
    };

    return (
        <>
            <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border border-slate-200/60 bg-linear-to-br from-slate-50/50 to-white/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-linear-to-br from-emerald-500 to-emerald-500 shadow-lg shadow-purple-500/50 flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-white" strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                                AI Assistant
                            </h3>
                            <p className="text-xs text-slate-500">Powered by advanced AI</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 space-y-6">
                    {/* Generate Summary */}
                    <div className="group p-5 bg-linear-to-br from-slate-50/50 to-white rounded-xl border border-slate-200/50 hover:border-slate-300/60 hover:sahdow-md transition-all duration-200">
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 rounded-lg bg-linear-to-br from-blue-100 to-cyan-100 flex items-center justify-center">
                                        <BookOpen
                                            className="w-4 h-4 text-blue-600 "
                                            strokeWidth={2}
                                        />
                                    </div>
                                    <h4 className="font-semibold text-slate-900">
                                        Generate Summary
                                    </h4>
                                </div>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    Get a concise summary of the entire document.
                                </p>
                            </div>
                            <button
                                onClick={handleGenerateSummary}
                                disabled={loadingAction === "summary"}
                                className="shrink-0 h-10 px-5 bg-linear-to-r from-teal-500  to-teal-600 hover:from-teal-600 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                            >
                                {loadingAction === "summary" ? (
                                    <span className="flex items-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Loading...
                                    </span>
                                ) : (
                                    "Summarize"
                                )}
                            </button>
                        </div>
                    </div>
                    {/* Explain Concept */}
                  <div className="group p-5 bg-linear-to-br from-slate-50/50 to-white rounded-xl border border-slate-200/60 border-slate-200/60 hover:border-slate-300/60 hover:shadow-md transition-all duration-200">
                 <form onSubmit={handleExplainConcept}>
                 <div className="flex items-center gap-3 mb-3">
           <div className="w-8 h-8 rounded-lg bg-linear-to-br from-amber-100 to-orange-100 flex items-center justify-center">
                  <Lightbulb
                  className="w-4 h-4 text-amber-600"
                        strokeWidth={2}
                        />
                    </div>
                    <h4 className="font-semibold text-slate-900">
                        Explain a Concept
                    </h4>
                    </div>
                    <p className="tetx-sm text-slate-600 leading-relaxed mb-4">
                    Enter a topic or concept from the document to get a detailed
                    explanation.
                    </p>
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={concept}
                        onChange={(e) => setConcept(e.target.value)}
                        placeholder="e.g., 'React Hooks'"
                        className="flex-1 h-11 border-2 border-slate-200 rounded-xl bg-slate-50/50 text-slate-900 placeholder-slate-400 text-sm font-medium transition-all duration-200 focus:outline-none focus:border-emerald-500 focus:bg-white focus:shadow-lg focus:shadow-purple-500/10"
                        disabled={loadingAction === "explain"}
                    />
                    <button
                        type="submit"
                        disabled={loadingAction === "explain" || !concept.trim()}
                        className="shrink-0 h-11 px-5 bg-linear-to-r  from-emerald-600 to-emerald-500 hover:from-emerald-600 hover:to-emerald-600 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-lg sahdow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
                    >
                        {loadingAction === "explain" ? (
                        <span className="flex items-center gap-2">
                            <div className="w-4 h-4 botrder-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Loading...
                        </span>
                        ) : (
                        "Explain"
                        )}
                </button>  
                                    
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        
    {/* Result Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        title={modalTitle}
      >
        {modalTitle === "Generated Summary" ? (
          <div className="mb-4 flex items-center justify-end gap-2">
            {isSpeaking ? (
              <button
                type="button"
                onClick={stopSpeaking}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
              >
                <Square className="h-4 w-4" />
                Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={handleReadSummary}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
              >
                <Volume2 className="h-4 w-4" />
                Listen
              </button>
            )}
          </div>
        ) : null}

        <div className="max-h-[60vh] overflow-y-auto prose prose-sm max-w-none prose-slate">
          <MarkdownRenderer content={modalContent} />
        </div>
      </Modal>
    
    </>
    );
};

export default AIActions;
