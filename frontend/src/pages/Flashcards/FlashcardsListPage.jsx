import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import flashcardService from '../../services/flashcardService';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import FlashcardSetCard from '../../components/flashcards/FlashcardSetCard';
import toast from 'react-hot-toast';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const gridItem = {
  hidden: { opacity: 0, y: 24, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 200, damping: 20 } },
};

const shimmerKeyframes = `
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  .shimmer {
    background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
  }
`;

const SkeletonCard = ({ delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay }}
    className="rounded-3xl border border-slate-100 bg-white p-4"
  >
    <div className="mb-3 flex items-center gap-3">
      <div className="h-12 w-12 rounded-xl shimmer" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 rounded shimmer" />
        <div className="h-3 w-1/2 rounded shimmer" />
      </div>
    </div>
    <div className="space-y-2">
      <div className="h-3 w-full rounded shimmer" />
      <div className="h-3 w-2/3 rounded shimmer" />
    </div>
  </motion.div>
);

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
      return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} delay={i * 0.06} />
          ))}
        </div>
      );
    }

    if (flashcardSets.length === 0) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <EmptyState
            title="No Flashcard Sets Found"
            description="You haven't generated any flashcards yet. Go to a document to create your first set"
          />
        </motion.div>
      );
    }

    return (
      <motion.div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4" variants={containerVariants}>
        <AnimatePresence mode="popLayout">
          {flashcardSets.map((set) => (
            <motion.div
              key={set._id}
              variants={gridItem}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            >
              <FlashcardSetCard
                flashcardSet={set}
                onDelete={handleDeleteSet}
                deleting={deletingSetId === set._id}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    );
  };

  return (
    <motion.div
      className="page-shell"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <style>{shimmerKeyframes}</style>
      <motion.div
        variants={{
          hidden: { opacity: 0, y: 16 },
          visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 22 } },
        }}
        className="relative overflow-hidden rounded-[32px] border border-sky-100 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.12),transparent_24%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.10),transparent_20%),linear-gradient(180deg,#ffffff_0%,#fbfdff_100%)] p-6 shadow-[0_24px_70px_rgba(59,130,246,0.08)]"
      >
        <div className="pointer-events-none absolute -top-8 -right-8 h-40 w-40 rounded-full bg-gradient-to-br from-sky-200/40 to-blue-300/20 blur-2xl pulse-glow" />
        <div className="pointer-events-none absolute -bottom-12 left-20 h-32 w-32 rounded-full bg-gradient-to-tr from-indigo-200/30 to-sky-200/20 blur-2xl pulse-glow" style={{ animationDelay: '1.5s' }} />
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Your Flashcard Library</h2>
            <p className="mt-1 text-sm text-slate-500">Same study flow, refreshed design.</p>
          </div>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300 }}
            className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-700"
          >
            {flashcardSets.length} {flashcardSets.length === 1 ? 'set' : 'sets'}
          </motion.div>
        </div>

        {renderContent()}
      </motion.div>
    </motion.div>
  )
}

export default FlashcardsListPage;
