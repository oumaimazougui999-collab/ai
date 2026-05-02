import React, { useEffect, useState } from "react";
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
        if (!updatedCard) {
            return;
        }

        setSelectedSet((previousSet) => {
            if (!previousSet) {
                return previousSet;
            }

            return {
                ...previousSet,
                cards: previousSet.cards.map((card) =>
                    card._id === updatedCard._id ? { ...card, ...updatedCard } : card
                ),
            };
        });

        setFlashcardSets((previousSets) =>
            previousSets.map((set) =>
                set._id === setId
                    ? {
                        ...set,
                        cards: set.cards.map((card) =>
                            card._id === updatedCard._id ? { ...card, ...updatedCard } : card
                        ),
                    }
                    : set
            )
        );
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
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (documentId) {
            fetchFlashcardSets();
        }
    }, [documentId]);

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

    const handleDeleteRequest = (event, set) => {
        event.stopPropagation();
        setSetToDelete(set);
        setIsDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!setToDelete) {
            return;
        }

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

    const handleSelectSet = (set) => {
        setSelectedSet(set);
        resetSessionState();
    };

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
            const updatedCard = response?.data?.card;
            syncSelectedSetCard(selectedSet._id, updatedCard);

            if (knewIt) {
                newKnownCount += 1;
                setKnownCount(newKnownCount);
            }
        } catch (error) {
            toast.error(error.message || "Failed to save flashcard progress.");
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
                const updatedProgress = await progressService.completeFlashcardsLevel(
                    documentId,
                    currentProgressLevel,
                    passed
                );

                if (updatedProgress && onLearningProgressChange) {
                    onLearningProgressChange(updatedProgress);
                }
            } catch (error) {
                console.error("Failed to update flashcard progress.", error);
            }

            toast.success(`Session completed with a score of ${finalScore}%!`);
            return;
        }

        setCurrentCardIndex((previousIndex) => previousIndex + 1);
        setIsCardFlipped(false);
    };

    const renderFlashcardViewer = () => {
        if (isSessionComplete) {
            return (
                <div className="space-y-8">
                    <button
                        onClick={() => {
                            setSelectedSet(null);
                            resetSessionState();
                        }}
                        className="group inline-flex items-center gap-2 font-medium text-slate-600 transition-colors duration-200 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2} />
                        Back to Sets
                    </button>

                    <div className={`mx-auto flex max-w-xl flex-col items-center rounded-3xl border p-8 text-center shadow-xl ${
                        sessionPassed
                            ? "border-indigo-100 bg-[radial-gradient(circle_at_top_left,rgba(191,219,254,0.48),transparent_28%),linear-gradient(135deg,rgba(255,255,255,0.98),rgba(238,242,255,0.94),rgba(239,246,255,0.92))] shadow-indigo-100/40 animate-fade-up"
                            : "border-slate-200 bg-white shadow-slate-100/40"
                    }`}>
                        <div className={`flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white shadow-lg ${
                            sessionPassed
                                ? "bg-gradient-to-br from-indigo-500 to-cyan-500 shadow-indigo-200/60 animate-float-gentle"
                                : "bg-gradient-to-br from-slate-500 to-slate-700 shadow-slate-200/60"
                        }`}>
                            {sessionScore}%
                        </div>
                        <h3 className="mt-5 text-2xl font-semibold text-slate-900">
                            {sessionPassed ? "Nice work!" : "Session not passed"}
                        </h3>
                        <p className="mt-3 text-sm text-slate-600">
                            {sessionPassed
                                ? `You got ${knownCount}/${currentCards.length}. Your quiz is now unlocked.`
                                : `You need at least ${passingCount}/${currentCards.length} "I knew this" answers to continue.`}
                        </p>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
                                onClick={startSession}
                                className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-200"
                            >
                                Try Again
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedSet(null);
                                    resetSessionState();
                                }}
                                className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-600 hover:to-blue-600"
                            >
                                Back to Sets
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        if (!isSessionActive) {
            return (
                <div className="space-y-8">
                    <button
                        onClick={() => setSelectedSet(null)}
                        className="group inline-flex items-center gap-2 font-medium text-slate-600 transition-colors duration-200 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2} />
                        Back to Sets
                    </button>
                    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-indigo-100 bg-white p-8 text-center shadow-xl shadow-indigo-100/40">
                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow-lg shadow-indigo-200/60">
                            <Brain className="h-8 w-8" strokeWidth={2} />
                        </div>
                        <h2 className="text-2xl font-semibold text-slate-900">Ready to Study?</h2>
                        <p className="mb-6 mt-3 text-sm text-slate-600">
                            You need at least {passingCount}/{currentCards.length} "I knew this" answers to pass this set.
                        </p>
                        <button
                            onClick={startSession}
                            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-8 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 hover:from-indigo-600 hover:to-blue-600 active:scale-95 sm:w-auto"
                        >
                            Start Session
                        </button>
                    </div>
                </div>
            );
        }

        if (currentCards.length === 0) {
            return (
                <div className="space-y-8">
                    <button
                        onClick={() => setSelectedSet(null)}
                        className="group inline-flex items-center gap-2 font-medium text-slate-600 transition-colors duration-200 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2} />
                        Back to Sets
                    </button>
                    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-100/40">
                        <h3 className="text-xl font-semibold text-slate-900">No flashcards here yet</h3>
                        <p className="mt-3 text-sm text-slate-600">
                            This set does not contain any cards yet.
                        </p>
                    </div>
                </div>
            );
        }

        const currentCard = currentCards[currentCardIndex];

        return (
            <div className="space-y-8">
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => {
                            setSelectedSet(null);
                            resetSessionState();
                        }}
                        className="group inline-flex items-center gap-2 font-medium text-slate-600 transition-colors duration-200 hover:text-indigo-600"
                    >
                        <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" strokeWidth={2} />
                        Exit Session
                    </button>
                </div>

                <div className="flex flex-col items-center space-y-6">
                    <div className="w-full max-w-md space-y-4">
                        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 px-5 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Session Progress</p>
                                    <p className="mt-1 text-sm font-semibold text-indigo-900">Keep going</p>
                                </div>
                                <p className="text-sm font-semibold text-indigo-900">
                                    {currentCardIndex + 1} / {currentCards.length}
                                </p>
                            </div>
                        </div>
                        <Flashcard
                            flashcard={currentCard}
                            isFlipped={isCardFlipped}
                            onFlip={() => setIsCardFlipped((previousValue) => !previousValue)}
                        />
                    </div>

                    {isCardFlipped ? (
                        <div className="mt-4 flex w-full max-w-md flex-col items-center gap-4 sm:flex-row">
                            <button
                                onClick={() => handleGrade(false)}
                                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-red-100 px-5 text-sm font-semibold text-red-700 transition-all duration-200 hover:bg-red-200 hover:text-red-800"
                            >
                                I didn't know this
                            </button>
                            <button
                                onClick={() => handleGrade(true)}
                                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-indigo-100 px-5 text-sm font-semibold text-indigo-700 transition-all duration-200 hover:bg-indigo-200 hover:text-indigo-800"
                            >
                                I knew this
                            </button>
                        </div>
                    ) : (
                        <div className="mt-4 flex h-12 items-center justify-center text-sm font-medium text-neutral-500">
                            Click the card to reveal the answer
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const renderSetList = () => {
        if (loading) {
            return (
                <div className="flex items-center justify-center py-20">
                    <Spinner />
                </div>
            );
        }

        if (flashcardSets.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center px-6 py-16">
                    <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-blue-100">
                        <Brain className="h-8 w-8 text-indigo-600" strokeWidth={2} />
                    </div>
                    <h3 className="mb-2 text-xl font-semibold text-slate-900">
                        No Flashcards Yet
                    </h3>
                    <p className="mb-8 max-w-sm text-center text-sm text-slate-500">
                        {"Generate flashcards from your document to start learning and reinforce your knowledge."}
                    </p>
                    <button
                        onClick={handleGenerateFlashcards}
                        disabled={generating}
                        className="group inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 active:scale-95 hover:from-indigo-600 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                    >
                        {generating ? (
                            <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Sparkles className="h-4 w-4" strokeWidth={2} />
                                Generate Flashcards
                            </>
                        )}
                    </button>
                </div>
            );
        }

        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <h3 className="text-lg font-semibold text-slate-900">
                            Your Flashcard Sets
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            {flashcardSets.length} {flashcardSets.length === 1 ? "set" : "sets"} available
                        </p>
                    </div>
                    <button
                        onClick={handleGenerateFlashcards}
                        disabled={generating}
                        className="group inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 active:scale-95 hover:from-indigo-600 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                    >
                        {generating ? (
                            <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Plus className="h-4 w-4" strokeWidth={2.5} />
                                Generate New Set
                            </>
                        )}
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {flashcardSets.map((set) => (
                        <div
                            key={set._id}
                            onClick={() => handleSelectSet(set)}
                            className="group relative cursor-pointer rounded-2xl border-2 border-slate-200 bg-white/80 p-6 backdrop-blur-xl transition-all duration-200 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-500/10"
                        >
                            <button
                                onClick={(event) => handleDeleteRequest(event, set)}
                                className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 transition-all duration-200 hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100 md:opacity-0"
                            >
                                <Trash2 className="h-4 w-4" strokeWidth={2} />
                            </button>

                            <div className="space-y-4">
                                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-blue-100">
                                    <Brain className="h-6 w-6" strokeWidth={2} />
                                </div>
                                <div>
                                    <h4 className="mb-1 text-base font-semibold text-slate-900">
                                        Flashcard Set
                                    </h4>
                                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                                        Created {moment(set.createdAt).format("MMM D, YYYY")}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2 border-t border-slate-100 pt-2">
                                    <div className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5">
                                        <span className="text-sm font-semibold text-indigo-700">
                                            {set.cards.length} {set.cards.length === 1 ? "card" : "cards"}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <>
            <div className="rounded-3xl border border-slate-200/60 bg-white p-8 shadow-xl shadow-slate-200/50 backdrop-blur-xl">
                {selectedSet ? renderFlashcardViewer() : renderSetList()}
            </div>

            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Delete Flashcard Set?"
            >
                <div className="space-y-6">
                    <p className="text-sm text-slate-600">
                        Are you sure you want to delete this flashcard set? This action cannot be undone and all cards will be permanently removed.
                    </p>
                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsDeleteModalOpen(false)}
                            disabled={deleting}
                            className="h-11 rounded-xl bg-slate-100 px-5 text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirmDelete}
                            disabled={deleting}
                            className="rounded-xl bg-gradient-to-r from-rose-500 to-red-500 px-5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition-all duration-200 hover:from-rose-600 hover:to-red-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100"
                        >
                            {deleting ? (
                                <span className="flex items-center gap-2">
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Deleting...
                                </span>
                            ) : (
                                "Delete Set"
                            )}
                        </button>
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default FlashcardManager;
