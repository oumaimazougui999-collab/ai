import React, { useState, useEffect } from 'react';
import flashcardService from '../../services/flashcardService';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import FlashcardSetCard from '../../components/flashcards/FlashcardSetCard';
import toast from 'react-hot-toast';

const FlashcardsListPage = () => {
  const [flashcardSets, setFlashcardSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingSetId, setDeletingSetId] = useState(null);

  useEffect(() => {
    const fetchFlashcardSets = async () => {
      try {
        const response = await flashcardService.getAllFlashcardSets();
        setFlashcardSets(response.data);
      } catch (error) {
        toast.error('Failed to fetch flashcard sets.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchFlashcardSets();
  },[]);

  const handleDeleteSet = async (flashcardSet) => {
    const setTitle = flashcardSet?.documentId?.title || 'this flashcard set';
    const confirmed = window.confirm(`Delete ${setTitle}? This will permanently remove all cards in the set.`);

    if (!confirmed) {
      return;
    }

    try {
      setDeletingSetId(flashcardSet._id);
      const response = await flashcardService.deleteFlashcardSet(flashcardSet._id);
      setFlashcardSets((currentSets) => currentSets.filter((set) => set._id !== flashcardSet._id));
      toast.success(response?.message || 'Flashcard set deleted.');
    } catch (error) {
      toast.error(error?.message || 'Failed to delete flashcard set.');
    } finally {
      setDeletingSetId(null);
    }
  };

        const renderContent = () => {
        if (loading) {
          return <Spinner />;
        }

        if (flashcardSets.length === 0) {
          return (
            <EmptyState
              title="No Flashcard Sets Found"
              description="You haven't generated any flashcards yet. Go to a document to create your first set"
            />
          );
        }

        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg-grid-cols-4 gap-4">
            {flashcardSets.map((set) => (
              <FlashcardSetCard
                key={set._id}
                flashcardSet={set}
                onDelete={handleDeleteSet}
                deleting={deletingSetId === set._id}
              />
            ))}
          </div>
        );
        };
  return (
    <div className="page-shell">
      <div className="relative animate-fade-soft overflow-hidden rounded-[32px] border border-sky-100 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.12),transparent_24%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.10),transparent_20%),linear-gradient(180deg,#ffffff_0%,#fbfdff_100%)] p-6 shadow-[0_24px_70px_rgba(59,130,246,0.08)]">
        <div className="accent-orb left-10 top-0 h-24 w-24 bg-sky-200/70" />
        <div className="accent-orb bottom-4 right-10 h-28 w-28 bg-indigo-200/60" />
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Your Flashcard Library</h2>
            <p className="mt-1 text-sm text-slate-500">Same study flow, refreshed design.</p>
          </div>
          <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700">
            {flashcardSets.length} {flashcardSets.length === 1 ? 'set' : 'sets'}
          </div>
        </div>

        {renderContent()}
      </div>
    </div>
  )
}

export default FlashcardsListPage
