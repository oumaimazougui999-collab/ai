import { motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';

const Flashcard = ({ flashcard, isFlipped, onFlip }) => {
  return (
    <div className="relative w-full" style={{ perspective: '1200px', height: '360px' }}>
      <motion.div
        className="relative w-full h-full cursor-pointer"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        onClick={onFlip}
      >
        {/* Front */}
        <div
          className="absolute inset-0 flex flex-col rounded-3xl border-2 border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <div className="flex items-center justify-between mb-5">
            <span className="rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1 text-xs font-bold uppercase tracking-wider text-indigo-700">
              {flashcard?.topic || 'Flashcard'}
            </span>
            <span className="text-xs font-medium text-slate-400">Question</span>
          </div>

          {/* Decorative dots */}
          <div className="pointer-events-none absolute right-8 top-8 grid grid-cols-4 gap-1.5 opacity-10">
            {Array.from({ length: 16 }).map((_, i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            ))}
          </div>

          <div className="flex flex-1 items-center justify-center px-2">
            <p className="text-xl sm:text-2xl font-bold text-slate-900 text-center leading-relaxed">
              {flashcard?.question}
            </p>
          </div>

          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            Click to reveal answer
          </motion.div>
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 flex flex-col rounded-3xl bg-indigo-600 p-8 shadow-xl shadow-indigo-500/30"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          {/* Animated glow blobs */}
          <motion.div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-indigo-500/50 blur-3xl"
            animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="pointer-events-none absolute -left-8 bottom-8 h-28 w-28 rounded-full bg-indigo-400/40 blur-2xl"
            animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />

          <div className="relative z-10 flex items-center justify-between mb-5">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              <Sparkles className="h-3 w-3" strokeWidth={2.5} />
              Answer
            </span>
            <span className="text-xs font-medium text-indigo-200">Click to flip back</span>
          </div>

          <div className="relative z-10 flex flex-1 items-center justify-center px-2">
            <p className="text-lg sm:text-xl text-white text-center font-semibold leading-relaxed">
              {flashcard?.answer}
            </p>
          </div>

          <div className="relative z-10 flex items-center justify-center gap-2 text-xs font-semibold text-white/60">
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={2.5} />
            Click to see question
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Flashcard;
