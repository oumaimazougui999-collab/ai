import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, BookOpen, Brain } from 'lucide-react';
import flashcardService from '../../services/flashcardService';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import Flashcard from '../../components/flashcards/Flashcard';
import toast from 'react-hot-toast';

const pageVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const slideUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 220, damping: 24 } },
};

const FlashcardPage = () => {
  const { id: documentId } = useParams();
  const [flashcards, setFlashcards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  useEffect(() => {
    const fetchFlashcards = async () => {
      try {
        const response = await flashcardService.getFlashcardsForDocument(documentId);
        const nextSet = response.data[0] || null;
        setFlashcards(nextSet?.cards || []);
      } catch (error) {
        toast.error('Failed to fetch flashcards.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchFlashcards();
  }, [documentId]);

  const handleNextCard = () => {
    if (currentCardIndex < flashcards.length - 1) { setCurrentCardIndex(p => p + 1); setIsCardFlipped(false); }
  };
  const handlePrevCard = () => {
    if (currentCardIndex > 0) { setCurrentCardIndex(p => p - 1); setIsCardFlipped(false); }
  };

  const renderContent = () => {
    if (loading) return <div className="flex justify-center py-20"><Spinner /></div>;
    if (flashcards.length === 0) {
      return (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <EmptyState title="No Flashcards Found" description="Haven't generated any flashcards for this document yet." />
        </motion.div>
      );
    }

    const currentCard = flashcards[currentCardIndex];
    const progress = ((currentCardIndex + 1) / flashcards.length) * 100;

    return (
      <motion.div className="flex flex-col items-center gap-6" variants={pageVariants}>
        {/* Progress banner */}
        <motion.div variants={slideUp} className="w-full max-w-2xl overflow-hidden rounded-2xl bg-indigo-600 p-5">
          <div className="mb-3 flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4" strokeWidth={2} />
              <span className="text-sm font-semibold">Reviewing Flashcards</span>
            </div>
            <motion.span key={currentCardIndex} initial={{ scale: 1.3, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }}
              className="rounded-lg bg-white/20 px-3 py-1 text-sm font-bold">
              {currentCardIndex + 1} / {flashcards.length}
            </motion.span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
            <motion.div className="h-full rounded-full bg-white"
              initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.4, ease: 'easeOut' }} />
          </div>
        </motion.div>

        {/* Card */}
        <motion.div variants={slideUp} className="w-full max-w-2xl">
          <AnimatePresence mode="wait">
            <motion.div key={currentCard._id || currentCardIndex}
              initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}>
              <Flashcard flashcard={currentCard} isFlipped={isCardFlipped} onFlip={() => setIsCardFlipped(p => !p)} />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Dots */}
        <motion.div variants={slideUp} className="flex flex-wrap items-center justify-center gap-2">
          {flashcards.map((_, idx) => (
            <motion.button key={idx} whileHover={{ scale: 1.3 }} whileTap={{ scale: 0.9 }}
              onClick={() => { setCurrentCardIndex(idx); setIsCardFlipped(false); }}
              className={`rounded-full transition-all ${idx === currentCardIndex ? 'h-3 w-8 bg-indigo-600' : idx < currentCardIndex ? 'h-3 w-3 bg-indigo-300' : 'h-3 w-3 bg-slate-200'}`} />
          ))}
        </motion.div>

        {/* Navigation */}
        <motion.div variants={slideUp} className="flex items-center gap-4">
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={handlePrevCard} disabled={currentCardIndex === 0}
            className="flex h-12 items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40">
            <ChevronLeft className="h-4 w-4" /> Previous
          </motion.button>

          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            onClick={handleNextCard} disabled={currentCardIndex === flashcards.length - 1}
            className="flex h-12 items-center gap-2 rounded-2xl bg-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40">
            Next <ChevronRight className="h-4 w-4" />
          </motion.button>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <motion.div initial="hidden" animate="visible" variants={pageVariants} className="mx-auto max-w-3xl space-y-6">
      <motion.div variants={slideUp}>
        <Link to={`/documents/${documentId}`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 hover:shadow-md">
          <ArrowLeft size={16} /> Back to Document
        </Link>
      </motion.div>

      <motion.div variants={slideUp} className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
          <BookOpen className="h-5 w-5 text-white" strokeWidth={2} />
        </div>
        <div>
          <h1 className="text-2xl font-black text-slate-900">Flashcards</h1>
          <p className="text-sm text-slate-500">Study and review your cards</p>
        </div>
      </motion.div>

      {renderContent()}
    </motion.div>
  );
};

export default FlashcardPage;
