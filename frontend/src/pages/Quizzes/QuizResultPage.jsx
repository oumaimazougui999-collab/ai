import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import quizService from '../../services/quizService';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle2, XCircle, Trophy, Target, BookOpen } from 'lucide-react';

const pageVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const slideUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 220, damping: 24 } },
};

const staggerCards = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const cardItem = { hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 22 } } };

const QuizResultPage = () => {
  const normalizeAnswer = (value = '') => value.trim().toLowerCase();
  const { quizId } = useParams();
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const data = await quizService.getQuizResults(quizId);
        setResults(data);
      } catch (error) {
        toast.error('Failed to fetch quiz results.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [quizId]);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Spinner /></div>;
  if (!results || !results.data) {
    return <div className="flex min-h-[60vh] items-center justify-center"><p className="text-slate-600">Quiz results not found.</p></div>;
  }

  const { data: { quiz, results: detailedResults } } = results;
  const score = quiz.score;
  const totalQuestions = detailedResults.length;
  const correctAnswers = detailedResults.filter(r => r.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;

  const getScoreMessage = (s) => {
    if (s >= 90) return 'Outstanding! 🎉';
    if (s >= 80) return 'Great job! 🙌';
    if (s >= 70) return 'Good work! 👍';
    if (s >= 60) return 'Not bad! 💪';
    return 'Keep practicing!';
  };

  return (
    <motion.div className="max-w-5xl mx-auto" initial="hidden" animate="visible" variants={pageVariants}>
      {/* Back link */}
      <motion.div variants={slideUp} className="mb-6">
        <Link to={`/documents/${quiz.document._id}`}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-700 hover:shadow-md">
          <ArrowLeft className="h-4 w-4" strokeWidth={2} /> Back to Document
        </Link>
      </motion.div>

      <motion.div variants={slideUp} className="mb-6">
        <h1 className="text-3xl font-black text-slate-900">{quiz.title || 'Quiz'} Results</h1>
        <p className="mt-1 text-slate-500">Here's how you performed.</p>
      </motion.div>

      {/* Score Card */}
      <motion.div variants={slideUp} className="relative mb-8 overflow-hidden rounded-3xl bg-indigo-600 p-8 text-center shadow-2xl shadow-indigo-500/30">
        <motion.div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-500/40"
          animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="pointer-events-none absolute -left-8 bottom-0 h-32 w-32 rounded-full bg-indigo-400/30 blur-2xl"
          animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative z-10">
          <motion.div initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 15 }}
            className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
            <Trophy className="h-8 w-8 text-white" strokeWidth={2} />
          </motion.div>

          <p className="text-sm font-bold uppercase tracking-widest text-indigo-200 mb-2">Your Score</p>
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
            className="text-6xl font-black text-white mb-2">{score}%</motion.div>
          <p className="text-lg font-semibold text-indigo-100">{getScoreMessage(score)}</p>

          {/* Stats row */}
          <motion.div variants={staggerCards} className="mt-6 flex items-center justify-center gap-4 flex-wrap">
            {[
              { icon: Target, label: `${totalQuestions} Total`, bg: 'bg-white/15', text: 'text-white' },
              { icon: CheckCircle2, label: `${correctAnswers} Correct`, bg: 'bg-white/20', text: 'text-white' },
              { icon: XCircle, label: `${incorrectAnswers} Incorrect`, bg: 'bg-white/10', text: 'text-indigo-200' },
            ].map(({ icon: Icon, label, bg, text }) => (
              <motion.div key={label} variants={cardItem}
                className={`flex items-center gap-2 rounded-xl ${bg} px-4 py-2.5`}>
                <Icon className={`h-4 w-4 ${text}`} strokeWidth={2} />
                <span className={`text-sm font-bold ${text}`}>{label}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Detailed Review */}
      <motion.div variants={slideUp} className="space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <BookOpen className="h-5 w-5 text-indigo-600" strokeWidth={2} />
          <h3 className="text-xl font-black text-slate-900">Detailed Review</h3>
        </div>

        <motion.div variants={staggerCards} className="space-y-4">
          {detailedResults.map((result, index) => {
            const userAnswerIndex = result.options.findIndex(opt => normalizeAnswer(opt) === normalizeAnswer(result.selectedAnswer || ''));
            const correctAnswerIndex = result.options.findIndex(opt => normalizeAnswer(opt) === normalizeAnswer(result.correctAnswer || ''));
            const isCorrect = result.isCorrect;

            return (
              <motion.div key={index} variants={cardItem} whileHover={{ y: -2 }}
                className="overflow-hidden rounded-2xl border-2 border-slate-100 bg-white shadow-sm transition hover:border-indigo-100 hover:shadow-md">
                {/* Question header */}
                <div className={`flex items-center justify-between gap-4 px-6 py-4 ${isCorrect ? 'bg-indigo-50 border-b border-indigo-100' : 'bg-slate-50 border-b border-slate-100'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black ${isCorrect ? 'bg-indigo-600 text-white' : 'bg-slate-300 text-slate-700'}`}>
                      {index + 1}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">{result.question}</h4>
                  </div>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: index * 0.04 + 0.3, type: 'spring', stiffness: 300 }}
                    className={`shrink-0 flex h-9 w-9 items-center justify-center rounded-xl border-2 ${isCorrect ? 'border-indigo-200 bg-indigo-50' : 'border-slate-200 bg-white'}`}>
                    {isCorrect ? <CheckCircle2 className="h-5 w-5 text-indigo-600" strokeWidth={2.5} /> : <XCircle className="h-5 w-5 text-slate-400" strokeWidth={2.5} />}
                  </motion.div>
                </div>

                {/* Options */}
                <div className="space-y-2.5 p-5">
                  {result.options.map((option, optIndex) => {
                    const isCorrectOption = optIndex === correctAnswerIndex;
                    const isUserAnswer = optIndex === userAnswerIndex;
                    const isWrongAnswer = isUserAnswer && !isCorrect;

                    return (
                      <motion.div key={optIndex}
                        initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04 + optIndex * 0.04 + 0.2 }}
                        className={`flex items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 ${
                          isCorrectOption ? 'border-indigo-300 bg-indigo-50' : isWrongAnswer ? 'border-red-200 bg-red-50' : 'border-slate-100 bg-slate-50'
                        }`}>
                        <span className={`text-sm font-medium ${isCorrectOption ? 'text-indigo-900' : isWrongAnswer ? 'text-red-900' : 'text-slate-600'}`}>
                          {option}
                        </span>
                        <div className="flex gap-2 shrink-0">
                          {isCorrectOption && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-indigo-100 border border-indigo-300 px-2 py-1 text-xs font-bold text-indigo-700">
                              <CheckCircle2 className="h-3 w-3" strokeWidth={2.5} /> Correct
                            </span>
                          )}
                          {isWrongAnswer && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-red-100 border border-red-300 px-2 py-1 text-xs font-bold text-red-700">
                              <XCircle className="h-3 w-3" strokeWidth={2.5} /> Your Answer
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <AnimatePresence>
                  {result.explanation && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 mt-0.5">
                          <BookOpen className="h-3.5 w-3.5 text-indigo-600" strokeWidth={2} />
                        </div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-slate-400 mb-1">Explanation</p>
                          <p className="text-sm text-slate-700 leading-relaxed">{result.explanation}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </motion.div>

      {/* Return button */}
      <motion.div variants={slideUp} className="mt-8 flex justify-center pb-8">
        <Link to={`/documents/${quiz.document._id}`}>
          <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
            className="flex h-12 items-center gap-2 rounded-2xl bg-indigo-600 px-8 text-sm font-bold text-white shadow-2xl shadow-indigo-500/30 transition hover:bg-indigo-700">
            <ArrowLeft className="h-4 w-4" strokeWidth={2.5} /> Return to Document
          </motion.button>
        </Link>
      </motion.div>
    </motion.div>
  );
};

export default QuizResultPage;
