import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Brain, Plus, Sparkles, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import moment from "moment";

import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import progressService from "../../services/progressService";
import Spinner from "../common/Spinner";
import Modal from "../common/Modal";
import Flashcard from "./Flashcard";

const FlashcardManager = ({ documentId, learningProgress, onLearningProgressChange }) => {
    const [flashcardSets, setFlashcardSets] = useState([]);
    const [selectedSet, setSelectedSet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [isSessionComplete, setIsSessionComplete] = useState(false);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isCardFlipped, setIsCardFlipped] = useState(false);
    const [knownCount, setKnownCount] = useState(0);
    const [sessionScore, setSessionScore] = useState(null);
    const [sessionPassed, setSessionPassed] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [setToDelete, setSetToDelete] = useState(null);

    const currentProgressLevel = learningProgress?.currentLevel || "easy";

    const resetSessionState = () => {
        setIsSessionActive(false);
        setIsSessionComplete(false);
        setCurrentCardIndex(0);
        setIsCardFlipped(false);
        setKnownCount(0);
        setSessionScore(null);
        setSessionPassed(false);
    };

    const syncSelectedSetCard = (setId, updatedCard) => {
        if (!updatedCard) return;
        setSelectedSet(prev => !prev ? prev : { ...prev, cards: prev.cards.map(c => c._id === updatedCard._id ? { ...c, ...updatedCard } : c) });
        setFlashcardSets(prev => prev.map(set => set._id === setId ? { ...set, cards: set.cards.map(c => c._id === updatedCard._id ? { ...c, ...updatedCard } : c) } : set));
    };

    const fetchFlashcardSets = async () => {
        setLoading(true);
        try {
            const response = await flashcardService.getFlashcardsForDocument(documentId);
            setFlashcardSets(response.data);
            setSelectedSet(null);
            resetSessionState();
        } catch (error) {
            toast.error("Failed to fetch flashcard sets.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (documentId) fetchFlashcardSets(); }, [documentId]);

    const handleGenerateFlashcards = async () => {
        setGenerating(true);
        try {
            await aiService.generateFlashcards(documentId);
            toast.success("Flashcards generated successfully!");
            await fetchFlashcardSets();
        } catch (error) {
            toast.error(error.message || "Failed to generate flashcards.");
        } finally {
            setGenerating(false);
        }
    };

    const handleDeleteRequest = (event, set) => { event.stopPropagation(); setSetToDelete(set); setIsDeleteModalOpen(true); };

    const handleConfirmDelete = async () => {
        if (!setToDelete) return;
        setDeleting(true);
        try {
            await flashcardService.deleteFlashcardSet(setToDelete._id);
            toast.success("Flashcard set deleted successfully!");
            setIsDeleteModalOpen(false);
            setSetToDelete(null);
            await fetchFlashcardSets();
        } catch (error) {
            toast.error(error.message || "Failed to delete flashcard set.");
        } finally {
            setDeleting(false);
        }
    };

    const handleSelectSet = (set) => { setSelectedSet(set); resetSessionState(); };

    const startSession = () => {
        setIsSessionActive(true);
        setIsSessionComplete(false);
        setCurrentCardIndex(0);
        setIsCardFlipped(false);
        setKnownCount(0);
        setSessionScore(null);
        setSessionPassed(false);
    };

    const currentCards = selectedSet?.cards || [];
    const passingCount = Math.min(7, currentCards.length || 0);

    const handleGrade = async (knewIt) => {
        const currentCard = currentCards[currentCardIndex];
        let newKnownCount = knownCount;
        try {
            const response = await flashcardService.setEvaluation(currentCard._id, knewIt);
            syncSelectedSetCard(selectedSet._id, response?.data?.card);
            if (knewIt) { newKnownCount += 1; setKnownCount(newKnownCount); }
        } catch (error) {
            toast.error(error.message || "Failed to save progress.");
            return;
        }

        if (currentCardIndex >= currentCards.length - 1) {
            const totalCards = currentCards.length;
            const finalScore = totalCards > 0 ? Math.round((newKnownCount / totalCards) * 100) : 0;
            const passed = newKnownCount >= passingCount;
            setSessionScore(finalScore);
            setIsSessionComplete(true);
            setIsSessionActive(false);
            setSessionPassed(passed);
            try {
                const updatedProgress = await progressService.completeFlashcardsLevel(documentId, currentProgressLevel, passed);
                if (updatedProgress && onLearningProgressChange) onLearningProgressChange(updatedProgress);
            } catch (error) {
                console.error("Failed to update flashcard progress.", error);
            }
            toast.success(`Session completed with a score of ${finalScore}%!`);
            return;
        }
        setCurrentCardIndex(prev => prev + 1);
        setIsCardFlipped(false);
    };

    const renderFlashcardViewer = () => {
        if (isSessionComplete) {
            return (
                <div className="space-y-6">
                    <button onClick={() => { setSelectedSet(null); resetSessionState(); }}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600">
                        <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Back to Sets
                    </button>

                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                        className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
                            className={`mb-5 flex h-20 w-20 items-center justify-center rounded-2xl text-2xl font-black text-white shadow-xl ${sessionPassed ? 'bg-indigo-600 shadow-indigo-500/40' : 'bg-slate-400 shadow-slate-300/40'}`}>
                            {sessionScore}%
                        </motion.div>
                        <h3 className="text-2xl font-black text-slate-900">{sessionPassed ? "Nice work! 🎉" : "Session not passed"}</h3>
                        <p className="mt-3 text-sm text-slate-500 max-w-xs">
                            {sessionPassed
                                ? `You got ${knownCount}/${currentCards.length}. Your quiz is now unlocked.`
                                : `You need at least ${passingCount}/${currentCards.length} "I knew this" answers to continue.`}
                        </p>
                        <div className="mt-7 flex flex-wrap justify-center gap-3">
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={startSession}
                                className="h-11 rounded-xl border-2 border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50">
                                Try Again
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                onClick={() => { setSelectedSet(null); resetSessionState(); }}
                                className="h-11 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700">
                                Back to Sets
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            );
        }

        if (!isSessionActive) {
            return (
                <div className="space-y-6">
                    <button onClick={() => setSelectedSet(null)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600">
                        <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Back to Sets
                    </button>
                    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                        className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
                        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 shadow-xl shadow-indigo-500/30">
                            <Brain className="h-8 w-8 text-white" strokeWidth={2} />
                        </div>
                        <h2 className="text-2xl font-black text-slate-900">Ready to Study?</h2>
                        <p className="mt-3 mb-7 text-sm text-slate-500">
                            You need at least {passingCount}/{currentCards.length} "I knew this" answers to pass this set.
                        </p>
                        <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }} onClick={startSession}
                            className="h-12 w-full rounded-xl bg-indigo-600 px-8 text-sm font-bold text-white shadow-xl shadow-indigo-500/30 transition hover:bg-indigo-700 sm:w-auto">
                            Start Session
                        </motion.button>
                    </motion.div>
                </div>
            );
        }

        if (currentCards.length === 0) {
            return (
                <div className="space-y-6">
                    <button onClick={() => setSelectedSet(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600">
                        <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Back to Sets
                    </button>
                    <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl">
                        <h3 className="text-xl font-bold text-slate-900">No flashcards here yet</h3>
                        <p className="mt-2 text-sm text-slate-500">This set does not contain any cards yet.</p>
                    </div>
                </div>
            );
        }

        const currentCard = currentCards[currentCardIndex];
        const progress = ((currentCardIndex + 1) / currentCards.length) * 100;

        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <button onClick={() => { setSelectedSet(null); resetSessionState(); }}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-indigo-600">
                        <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Exit Session
                    </button>
                </div>

                <div className="flex flex-col items-center gap-6">
                    {/* Progress bar */}
                    <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-indigo-600 p-5">
                        <div className="mb-3 flex items-center justify-between text-white">
                            <p className="text-xs font-bold uppercase tracking-wide">Session Progress</p>
                            <p className="text-sm font-bold">{currentCardIndex + 1} / {currentCards.length}</p>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                            <motion.div className="h-full rounded-full bg-white"
                                initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
                        </div>
                    </div>

                    <div className="w-full max-w-xl">
                        <Flashcard flashcard={currentCard} isFlipped={isCardFlipped} onFlip={() => setIsCardFlipped(p => !p)} />
                    </div>

                    <AnimatePresence mode="wait">
                        {isCardFlipped ? (
                            <motion.div key="grade" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
                                className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => handleGrade(false)}
                                    className="flex h-12 w-full items-center justify-center rounded-xl border-2 border-red-200 bg-red-50 text-sm font-bold text-red-700 transition hover:bg-red-100">
                                    ✗ &nbsp; I didn't know this
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => handleGrade(true)}
                                    className="flex h-12 w-full items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700">
                                    ✓ &nbsp; I knew this
                                </motion.button>
                            </motion.div>
                        ) : (
                            <motion.div key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="flex h-12 items-center justify-center text-sm font-medium text-slate-400">
                                Click the card to reveal the answer
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        );
    };

    const renderSetList = () => {
        if (loading) return <div className="flex items-center justify-center py-20"><Spinner /></div>;

        if (flashcardSets.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                        <Brain className="h-8 w-8 text-indigo-600" strokeWidth={2} />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-slate-900">No Flashcards Yet</h3>
                    <p className="mb-7 max-w-sm text-sm text-slate-500">Generate flashcards from your document to start learning.</p>
                    <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}
                        onClick={handleGenerateFlashcards} disabled={generating}
                        className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-7 text-sm font-bold text-white shadow-xl shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                        {generating ? <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Generating...</>
                            : <><Sparkles className="h-4 w-4" strokeWidth={2} /> Generate Flashcards</>}
                    </motion.button>
                </div>
            );
        }

        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base font-bold text-slate-900">Your Flashcard Sets</h3>
                        <p className="text-sm text-slate-500">{flashcardSets.length} {flashcardSets.length === 1 ? "set" : "sets"} available</p>
                    </div>
                    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                        onClick={handleGenerateFlashcards} disabled={generating}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-50">
                        {generating ? <><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Generating...</>
                            : <><Plus className="h-4 w-4" strokeWidth={2.5} /> Generate New Set</>}
                    </motion.button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {flashcardSets.map(set => (
                        <motion.div key={set._id} whileHover={{ y: -4, shadow: '0 20px 40px rgba(79,70,229,0.12)' }} whileTap={{ scale: 0.98 }}
                            onClick={() => handleSelectSet(set)}
                            className="group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/60">
                            {/* Subtle hover glow */}
                            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-indigo-50 opacity-0 transition-opacity group-hover:opacity-100" />

                            <button onClick={e => handleDeleteRequest(e, set)}
                                className="absolute right-4 top-4 z-10 rounded-lg p-2 text-slate-300 transition hover:bg-red-50 hover:text-red-500 opacity-0 group-hover:opacity-100">
                                <Trash2 className="h-4 w-4" strokeWidth={2} />
                            </button>

                            <div className="relative space-y-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
                                    <Brain className="h-6 w-6 text-white" strokeWidth={2} />
                                </div>
                                <div>
                                    <h4 className="text-base font-bold text-slate-900">Flashcard Set</h4>
                                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mt-0.5">
                                        Created {moment(set.createdAt).format("MMM D, YYYY")}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                                    <span className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700">
                                        {set.cards.length} {set.cards.length === 1 ? "card" : "cards"}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <>
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/40">
                {selectedSet ? renderFlashcardViewer() : renderSetList()}
            </div>

            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Flashcard Set?">
                <div className="space-y-6">
                    <p className="text-sm text-slate-600">Are you sure you want to delete this flashcard set? This action cannot be undone.</p>
                    <div className="flex items-center justify-end gap-3">
                        <button onClick={() => setIsDeleteModalOpen(false)} disabled={deleting}
                            className="h-11 rounded-xl border-2 border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 disabled:opacity-50">
                            Cancel
                        </button>
                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            onClick={handleConfirmDelete} disabled={deleting}
                            className="h-11 rounded-xl bg-red-500 px-5 text-sm font-bold text-white shadow-lg shadow-red-400/30 transition hover:bg-red-600 disabled:opacity-50">
                            {deleting ? <span className="flex items-center gap-2"><div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />Deleting...</span> : "Delete Set"}
                        </motion.button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default FlashcardManager;
