import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, FileText, Sparkles } from 'lucide-react';

const cardMotion = {
  y: [0, -12, 0],
  rotate: [0, 2, 0],
};

const FloatingStudyScene = ({ className = '' }) => {
  return (
    <div
      className={`pointer-events-none relative ${className}`}
      style={{ perspective: '1800px' }}
      aria-hidden="true"
    >
      <motion.div
        className="absolute left-4 top-10 h-28 w-40 rounded-[24px] border border-white/70 bg-[linear-gradient(135deg,rgba(124,58,237,0.92),rgba(59,130,246,0.85))] p-4 shadow-[0_35px_65px_rgba(99,102,241,0.26)]"
        style={{ transform: 'translateZ(90px) rotateX(18deg) rotateY(-20deg) rotateZ(-8deg)', transformStyle: 'preserve-3d' }}
        animate={cardMotion}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/18 text-white backdrop-blur">
          <FileText className="h-5 w-5" />
        </div>
        <div className="space-y-2">
          <div className="h-2.5 w-20 rounded-full bg-white/70" />
          <div className="h-2.5 w-24 rounded-full bg-white/40" />
          <div className="h-2.5 w-16 rounded-full bg-white/30" />
        </div>
      </motion.div>

      <motion.div
        className="absolute left-24 top-0 h-24 w-36 rounded-[22px] border border-white/70 bg-white/90 p-4 shadow-[0_28px_60px_rgba(15,23,42,0.15)]"
        style={{ transform: 'translateZ(150px) rotateX(12deg) rotateY(18deg) rotateZ(10deg)', transformStyle: 'preserve-3d' }}
        animate={{ y: [0, 10, 0], rotate: [10, 6, 10] }}
        transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <BookOpen className="h-4 w-4" />
        </div>
        <div className="space-y-2">
          <div className="h-2.5 w-16 rounded-full bg-violet-200" />
          <div className="h-2.5 w-24 rounded-full bg-slate-200" />
          <div className="h-2.5 w-12 rounded-full bg-slate-100" />
        </div>
      </motion.div>

      <motion.div
        className="absolute bottom-0 right-6 flex h-16 w-16 items-center justify-center rounded-[22px] bg-[linear-gradient(135deg,#f97316,#facc15)] text-white shadow-[0_24px_50px_rgba(249,115,22,0.28)]"
        style={{ transform: 'translateZ(220px) rotateX(24deg) rotateY(-14deg)', transformStyle: 'preserve-3d' }}
        animate={{ y: [0, -8, 0], rotate: [0, 10, 0], scale: [1, 1.05, 1] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Sparkles className="h-7 w-7 fill-white" />
      </motion.div>

      <motion.div
        className="absolute right-14 top-12 h-28 w-28 rounded-full bg-violet-300/35 blur-2xl"
        animate={{ scale: [1, 1.15, 1], x: [0, 10, 0], y: [0, -12, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute left-16 bottom-6 h-24 w-24 rounded-full bg-sky-200/45 blur-2xl"
        animate={{ scale: [1, 1.1, 1], x: [0, -8, 0], y: [0, 8, 0] }}
        transition={{ duration: 6.4, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
};

export default FloatingStudyScene;
