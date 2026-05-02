import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import flashcardService from "../../services/flashcardService";
import PageHeader from "../../components/common/PageHeader";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";
import Flashcard from "../../components/flashcards/Flashcard";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";

const FlashcardPage = () => {
  const { id: documentId } = useParams();
  const [flashcards, setFlashcards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  useEffect(() => {
    const fetchFlashcards = async () => {
      try {
        const response = await flashcardService.getFlashcardsForDocument(
          documentId
        );
        const nextSet = response.data[0] || null;
        setFlashcards(nextSet?.cards || []);
      } catch (error) {
        toast.error("Failed to fetch flashcards.");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchFlashcards();
  }, [documentId]);

  const handleNextCard = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
      setIsCardFlipped(false);
    }
  };

  const handlePrevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
      setIsCardFlipped(false);
    }
  };

  const renderContent = () => {
    if (loading) return <Spinner />;

    if (flashcards.length === 0) {
      return (
        <EmptyState
          title="No Flashcards Found"
          description="It looks like you haven't generated any flashcards for this document yet."
        />
      );
    }

    const currentCard = flashcards[currentCardIndex];

    return (
      <div className="flex flex-col items-center space-y-6">
        <div className="w-full max-w-2xl space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50 px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Reviewing Flashcards</p>
            </div>
            <div className="text-sm font-semibold text-indigo-900">
               {currentCardIndex + 1} / {flashcards.length}
            </div>
          </div>

          <Flashcard 
            flashcard={currentCard} 
            isFlipped={isCardFlipped} 
            onFlip={() => setIsCardFlipped(prev => !prev)} 
          />
        </div>

        <div className="flex items-center gap-6 mt-6">
            <button
                onClick={handlePrevCard}
                disabled={currentCardIndex === 0}
                className="group flex items-center gap-2 px-5 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
                <ChevronLeft className="w-4 h-4" />
                Previous
            </button>

            <button
                onClick={handleNextCard}
                disabled={currentCardIndex === flashcards.length - 1}
                className="group flex items-center gap-2 px-5 h-11 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
                Next
                <ChevronRight className="w-4 h-4" />
            </button>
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
      <PageHeader title="Flashcards" />
      {renderContent()}
    </div>
  );
};

export default FlashcardPage;
