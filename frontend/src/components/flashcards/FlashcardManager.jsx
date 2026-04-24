import React, { useState, useEffect } from "react";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
  ArrowLeft,
  Sparkles,
  Brain,
} from "lucide-react";
import toast from "react-hot-toast";
import moment from "moment";

import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import Spinner from "../common/Spinner";
import Modal from "../common/Modal";
import Flashcard from "./Flashcard";

const FlashcardManager = ({documentId}) => {
    const hasObservedEvaluation = (card) => Boolean(card.isStarred) || Boolean(card.lastReviewed) || card.reviewCount > 0;

    const [flashcardSets, setFlashcardSets] = useState([]);
    const [selectedSet, setSelectedSet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [isSessionComplete, setIsSessionComplete] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [setToDelete, setSetToDelete] = useState(null);

    const fetchFlashcardSets = async () => {
        setLoading(true);
        try {
            const response = await flashcardService.getFlashcardsForDocument(
                documentId
            );
            setFlashcardSets(response.data);
            setSelectedSet(null);
            setCurrentCardIndex(0);
            setIsSessionComplete(false);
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
                fetchFlashcardSets();
            } catch (error) {
                toast.error(error.message || "Failed to generate flashcards.");
            } finally {
                setGenerating(false);
            }
        
        };
    const handleNextCard = () => {
  if (selectedSet) {
    if (currentCardIndex >= selectedSet.cards.length - 1) {
      setIsSessionComplete(true);
      return;
    }

    setCurrentCardIndex((prevIndex) => prevIndex + 1);
  }
};
    const handlePrevCard = () => {
    if (selectedSet) {
        setCurrentCardIndex(
            (prevIndex) =>
                (prevIndex - 1 + selectedSet.cards.length) % selectedSet.cards.length
        );
    }
};

    const handleToggleStar = async (cardId) => {
        try {
        await flashcardService.toggleStar(cardId);
        const updatedSets = flashcardSets.map((set) => {
            if (set._id === selectedSet._id) {
            const updatedCards = set.cards.map((card) =>
                card._id === cardId
                    ? {
                        ...card,
                        isStarred: !card.isStarred,
                        lastReviewed: new Date().toISOString(),
                        reviewCount: (card.reviewCount || 0) + 1,
                    }
                    : card
            );
            return { ...set, cards: updatedCards };
            }
            return set;
        });
        setFlashcardSets(updatedSets);
        setSelectedSet(updatedSets.find((set) => set._id === selectedSet._id));
        toast.success("Self-evaluation updated!");
        } catch (error) {
        toast.error("Failed to update self-evaluation.");
        }

    };
        const handleDeleteRequest = (e, set) => {
            e.stopPropagation();
            setSetToDelete(set);
            setIsDeleteModalOpen(true);
        };

        const handleConfirmDelete = async () => {
            if (!setToDelete) return;
            setDeleting(true);
            try {
            await flashcardService.deleteFlashcardSet(setToDelete._id);
            toast.success("Flashcard set deleted successfully!");
            setIsDeleteModalOpen(false);
            setSetToDelete(null);
            fetchFlashcardSets();
            } catch (error) {
            toast.error(error.message || "Failed to delete flashcard set.");
            } finally {
            setDeleting(false);
            }

        };

        const handleSelectSet = (set) => {
            setSelectedSet(set);
            setCurrentCardIndex(0);
            setIsSessionComplete(false);
        };

        const renderFlashcardViewer = () => {
           if (isSessionComplete) {
                const evaluatedCount = selectedSet.cards.filter((card) => hasObservedEvaluation(card)).length;
                const understoodCount = selectedSet.cards.filter((card) => hasObservedEvaluation(card) && card.isStarred).length;

                return (
                <div className="space-y-8">
                    <button
                    onClick={() => {
                        setSelectedSet(null);
                        setIsSessionComplete(false);
                    }}
                    className="group inline-flex items-center gap-2 font-medium text-slate-600 hover:text-emerald-600 transition-colors duration-200"
                    >
                    <ArrowLeft
                        className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200"
                        strokeWidth={2}
                    />
                    Back to Sets
                    </button>

                    <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-emerald-100 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(236,253,245,0.94),rgba(239,246,255,0.92))] p-8 text-center shadow-xl shadow-emerald-100/40">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-2xl font-bold text-white shadow-lg shadow-emerald-200/60">
                            100%
                        </div>
                        <h3 className="mt-5 text-2xl font-semibold text-slate-900">Session completed</h3>
                        <p className="mt-3 text-sm text-slate-600">
                            You finished this flashcard set. It will stop here instead of looping back to the start.
                        </p>
                        <div className="mt-6 grid w-full gap-3 sm:grid-cols-2">
                            <div className="rounded-2xl border border-emerald-100 bg-white/80 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Reviewed</p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900">{evaluatedCount}</p>
                            </div>
                            <div className="rounded-2xl border border-cyan-100 bg-white/80 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Understood</p>
                                <p className="mt-2 text-2xl font-semibold text-slate-900">{understoodCount}</p>
                            </div>
                        </div>
                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
                                onClick={() => {
                                    setCurrentCardIndex(0);
                                    setIsSessionComplete(false);
                                }}
                                className="inline-flex h-11 items-center justify-center rounded-xl bg-slate-100 px-5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-slate-200"
                            >
                                Review Again
                            </button>
                            <button
                                onClick={() => {
                                    setSelectedSet(null);
                                    setCurrentCardIndex(0);
                                    setIsSessionComplete(false);
                                }}
                                className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:from-emerald-600 hover:to-teal-600"
                            >
                                Back to Sets
                            </button>
                        </div>
                    </div>
                </div>
                );
           }

           const currentCard = selectedSet.cards[currentCardIndex];
           const evaluatedCount = selectedSet.cards.filter((card) => hasObservedEvaluation(card)).length;
           const understoodCount = selectedSet.cards.filter((card) => hasObservedEvaluation(card) && card.isStarred).length;

                return (
                <div className="space-y-8">
                    {/* Back Button */}
                    <button
                    onClick={() => setSelectedSet(null)}
                    className="group inline-flex items-center gap-2 font-medium text-slate-600 hover:text-emerald-600 transition-colors duration-200"
                    >
                    <ArrowLeft
                        className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-200"
                        strokeWidth={2}
                    />
                    Back to Sets
                    </button>
                    {/* Flashcard Display */}
            <div className="flex flex-col items-center space-y-8">
            <div className="w-full max-w-2xl space-y-4">
                <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Self-Evaluation</p>
                        <p className="text-sm text-emerald-900">
                            {evaluatedCount > 0
                                ? `${understoodCount} of ${evaluatedCount} evaluated cards marked as understood`
                                : 'No cards have been self-evaluated yet'}
                        </p>
                    </div>
                    <div className="text-2xl font-semibold text-emerald-700">
                        {evaluatedCount > 0
                            ? Math.round((understoodCount / evaluatedCount) * 100)
                            : 0}%
                    </div>
                </div>
                <Flashcard
                flashcard={currentCard}
                onToggleStar={handleToggleStar}
                />
            </div>
            {/* Navigation Controls */}
            <div className="flex items-center gap-6">
            <button
                onClick={handlePrevCard}
                disabled={selectedSet.cards.length <= 1}
                className="group flex items-center gap-2 px-5 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-100"
            >
            <ChevronLeft
            className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-200"
            strokeWidth={2.5}
            />
            Previous
        </button>

        <div className="px-4 py-2 bg-slate-50 rounded-lg border border-slate-200">
            <span className="text-sm font-semibold text-slate-700">
            {currentCardIndex + 1}{" "}
            <span className="text-slate-400 font-normal">/</span>{" "}
            {selectedSet.cards.length}
            </span>
            </div>
            <button
            onClick={handleNextCard}
            disabled={selectedSet.cards.length <= 1}
            className="group flex items-center gap-2 px-5 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-slate-100"
        >
            Next
            <ChevronRight
            className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform duration-200"
            strokeWidth={2.5}
            />
        </button>
        </div>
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
    if (flashcardSets.length===0){
    return (
        <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-linear-to-br from-emerald-100 to-teal-100 mb-6">
                <Brain className="w-8 h-8 text-emerald-600" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
                No Flashcards Yet
            </h3>
            <p className="text-sm text-slate-500 mb-8 text-center max-w-sm">
                Generate flashcards from your document to start learning and 
                reinforce your knowledge.
            </p>
        <button
                onClick={handleGenerateFlashcards}
                disabled={generating}
                className="group inline-flex items-center gap-2 px-6 h-12 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl transition-all duration-200 text-sm rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 "
            >
                {generating ? (
                    <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" strokeWidth={2} />
                        Generate Flashcards
                    </>
                )}
            </button>
        </div>
    );
}
return (
<div className="space-y-6">
    {/* Header with Generate Button */}
    <div className="flex items-center justify-between">
        <div>
            <h3 className="text-lg font-semibold text-slate-900">
                Your Flashcard Sets
            </h3>
            <p className="text-sm text-slate-500 mt-1">
                {flashcardSets.length}{" "}
                {flashcardSets.length === 1 ? "set" : "sets"} available
            </p>
        </div>
        <button
        onClick={handleGenerateFlashcards}
        disabled={generating}
        className="group inline-flex items-center gap-2 px-5 h-11 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
        {generating ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Plus className="w-4 h-4" strokeWidth={2.5} />
                            Generate New Set
                        </>
                    )}
                </button>
            </div>
       {/*Flashcard Sets Grid*/}
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
  {flashcardSets.map((set) => (
    <div
      key={set._id}
      onClick={() => handleSelectSet(set)}
      className="group relative bg-white/80 backdrop-blur-xl border-2 border-slate-200 hover:border-emerald-300 rounded-2xl p-6 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/10"
    >
      {/* Delete Button */}
      <button
        onClick={(e) => handleDeleteRequest(e, set)}
        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
      >
        <Trash2 className="w-4 h-4" strokeWidth={2} />
      </button>

      {/* Set Content */}
      <div className="space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-linear-to-br from-emerald-100 to-teal-100">
          <Brain className="w-6 h-6" strokeWidth={2} />
        </div>
        <div>
        <h4 className="text-base font-semibold text-slate-900 mb-1">
          Flashcard Set
        </h4>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">
          Created {moment(set.createdAt).format("MMM D, YYYY")}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
        <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
          <span className="text-sm font-semibold text-emerald-700">
            {set.cards.length}{" "}
            {set.cards.length === 1 ? "card" : "cards"}
          </span>
        </div>
      </div>
    </div>
  </div>
))}
</div>
</div>        
)
};

    return (
        <>
        <div className="bg-white backdrop-blur-xl border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-200/50 p-8">
            {selectedSet ? renderFlashcardViewer() : renderSetList()}
        </div>
        {/* Delete Confirmation Modal */}
<Modal
  isOpen={isDeleteModalOpen}
  onClose={() => setIsDeleteModalOpen(false)}
  title="Delete Flashcard Set?"
>
  <div className="space-y-6">
    <p className="text-sm text-slate-600">
      Are you sure you want to delete this flashcard set? This action
      cannot be undone and all cards will be permanently removed.
    </p>
    <div className="flex items-center justify-end gap-3 pt-2">
      <button
        type="button"
        onClick={() => setIsDeleteModalOpen(false)}
        disabled={deleting}
        className="px-5 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Cancel
      </button>
      <button
        onClick={handleConfirmDelete}
        disabled={deleting}
        className="px-5 bg-linear-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-semibold text-sm rounded-xl transition-all duration-200 shadow-lg shadow-rose-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
      >
        {deleting ? (
          <span className="flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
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

    )
}

export default FlashcardManager
