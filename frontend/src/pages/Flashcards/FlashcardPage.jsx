import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  ChevronLeft,
  ChevronRight,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import flashcardService from "../../services/flashcardService";
import aiService from "../../services/aiService";
import PageHeader from "../../components/common/PageHeader";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Flashcard from "../../components/flashcards/Flashcard";
const FlashcardPage = () => {
  const hasObservedEvaluation = (card) => Boolean(card.isStarred) || Boolean(card.lastReviewed) || card.reviewCount > 0;

  const { id: documentId } = useParams();
  const [flashcardSets, setFlashcardSets] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isSessionComplete, setIsSessionComplete] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchFlashcards = async () => {
    setLoading(true);
    try {
      const response = await flashcardService.getFlashcardsForDocument(
        documentId
      );
      setFlashcardSets(response.data[0]);
      setFlashcards(response.data[0]?.cards || []);
      setCurrentCardIndex(0);
      setIsSessionComplete(false);
    } catch (error) {
      toast.error("Failed to fetch flashcards.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };
    useEffect(() => {
    fetchFlashcards();
  }, [documentId]);

  const handleGenerateFlashcards = async () => {
    setGenerating(true);
    try {
      await aiService.generateFlashcards(documentId);
      toast.success("Flashcards generated successfully!");
      fetchFlashcards();
    } catch (error) {
      toast.error(error.message || "Failed to generate flashcards.");
    } finally {
      setGenerating(false);
    }
  };

    const handleNextCard = () => {
      if (flashcards.length === 0) {
        return;
      }

      if (currentCardIndex >= flashcards.length - 1) {
        setIsSessionComplete(true);
        return;
      }

      setCurrentCardIndex((prevIndex) => prevIndex + 1);
    };
    const handlePrevCard = () => {
    setCurrentCardIndex(
      (prevIndex) => (prevIndex - 1 + flashcards.length) % flashcards.length
    );
  };
    const handleToggleStar = async (cardId) => {
    try {
      await flashcardService.toggleStar(cardId);
      setFlashcards((prevFlashcards) =>
        prevFlashcards.map((card) =>
          card._id === cardId
            ? {
                ...card,
                isStarred: !card.isStarred,
                lastReviewed: new Date().toISOString(),
                reviewCount: (card.reviewCount || 0) + 1,
              }
            : card
        )
      );
      toast.success("Self-evaluation updated!");
    } catch (error) {
      toast.error("Failed to update self-evaluation.");
    }
  };
       const handleDeleteFlashcardSet = async () => {
      setDeleting(true);
      try {
        await flashcardService.deleteFlashcardSet(flashcardSets._id);
        toast.success("Flashcard set deleted successfully!");
        setIsDeleteModalOpen(false);
        fetchFlashcards(); // Refetch to show empty state
      } catch (error) {
        toast.error(error.message || "Failed to delete flashcard set.");
      } finally {
        setDeleting(false);
      }
    };

    const renderFlashcardContent = () => {
      if (loading) {
        return <Spinner />;
      }

      if (flashcards.length === 0) {
        return (
          <EmptyState
            title="No Flashcards Yet"
            description="Generate flashcards from your document to start learning."
          />
        );
      }

      if (isSessionComplete) {
        const evaluatedCount = flashcards.filter((card) => hasObservedEvaluation(card)).length;
        const understoodCount = flashcards.filter((card) => hasObservedEvaluation(card) && card.isStarred).length;

        return (
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-emerald-100 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(236,253,245,0.94),rgba(239,246,255,0.92))] p-8 text-center shadow-xl shadow-emerald-100/40">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-2xl font-bold text-white shadow-lg shadow-emerald-200/60">
              100%
            </div>
            <h2 className="mt-5 text-2xl font-semibold text-slate-900">Flashcard session completed</h2>
            <p className="mt-3 text-sm text-slate-600">
              You reached the end of this set. Your flashcards will not loop automatically anymore.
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
              <Button
                variant="secondary"
                onClick={() => {
                  setCurrentCardIndex(0);
                  setIsSessionComplete(false);
                }}
              >
                Review Again
              </Button>
              <Link
                to={`/documents/${documentId}`}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all duration-200 hover:from-emerald-600 hover:to-teal-600"
              >
                Back to Document
              </Link>
            </div>
          </div>
        );
      }

    const currentCard = flashcards[currentCardIndex];
    const evaluatedCount = flashcards.filter((card) => hasObservedEvaluation(card)).length;
    const understoodCount = flashcards.filter((card) => hasObservedEvaluation(card) && card.isStarred).length;

    return (
      <div className="flex flex-col items-center space-y-6">
        <div className="w-full max-w-md space-y-4">
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Self-Evaluation</p>
            <div className="mt-2 flex items-end justify-between gap-4">
              <p className="text-sm text-emerald-900">
                {evaluatedCount > 0
                  ? `${understoodCount} of ${evaluatedCount} evaluated cards marked as understood`
                  : 'No cards have been self-evaluated yet'}
              </p>
              <span className="text-2xl font-semibold text-emerald-700">
                {evaluatedCount > 0 ? Math.round((understoodCount / evaluatedCount) * 100) : 0}%
              </span>
            </div>
          </div>
          <Flashcard flashcard={currentCard} onToggleStar={handleToggleStar} />
        </div>
        <div className="flex items-center gap-4">
          <Button
            onClick={handlePrevCard}
            variant="secondary"
            disabled={flashcards.length <= 1}
          >
            <ChevronLeft size={16} /> Previous
          </Button>
          <span className="text-sm text-neutral-600">
            {currentCardIndex + 1} / {flashcards.length}
          </span>
          <Button
            onClick={handleNextCard}
            variant="secondary"
            disabled={flashcards.length <= 1}
          >
          Next <ChevronRight size={16} />
          </Button>
          </div>
        </div>
    );
    };
    return (
      <div>
        <div className="mb-4">
          <Link
            to={`/documents/${documentId}`}
            className="inline-flex items-center gap-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Document
          </Link>
        </div>
        <PageHeader title="Flashcards">
          <div className="flex gap-2">
            {!loading &&
              (flashcards.length > 0 ? (
                <>
                  <Button
                    onClick={() => setIsDeleteModalOpen(true)}
                    disabled={deleting}
                  >
                    <Trash2 size={16} /> Delete Set
                  </Button>
                </>
                ) : (
            <Button onClick={handleGenerateFlashcards} disabled={generating}>
              {generating ? (
                <Spinner />
              ) : (
                <>
                  <Plus size={16} /> Generate Flashcards
                </>
              )}
            </Button>
       ))}
          </div>
        </PageHeader>

        {renderFlashcardContent()}

        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          title="Confirm Delete Flashcard Set"
        >
          <div className="space-y-4">
            <p className="txet-sm text-neutral-600">
              Are you sure you want to delete all flashcards for this document?
              This action cannot be undone.
            </p>
          <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setIsDeleteModalOpen(false)}
          disabled={deleting}
        >
          Cancel
        </Button>
        <Button
          onClick={handleDeleteFlashcardSet}
          disabled={deleting}
          className="bg-red-500 hobver:bg-red-600 active:bg-red-700 focus:ring-red-500 "
        >
          {deleting ? "Deleting..." : "Delete"}
        </Button>
      </div>
    </div>
  </Modal>
</div>
  )
}

export default FlashcardPage
