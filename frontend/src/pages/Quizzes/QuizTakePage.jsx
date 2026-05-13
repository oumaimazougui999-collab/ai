import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2, Brain, Sparkles } from 'lucide-react';
import quizService from '../../services/quizService';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

const pageVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.04 } },
};

const slideUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 220, damping: 24 } },
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const QuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await quizService.getQuizById(quizId);
        const fetchedQuiz = response.data;
        if (fetchedQuiz?.completedAt) { navigate(`/quizzes/${quizId}/results`, { replace: true }); return; }
        setQuiz(fetchedQuiz);
      } catch (error) {
        toast.error(error.message || 'Failed to fetch quiz.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [quizId]);

  const handleOptionChange = (questionId, optionIndex) => setSelectedAnswers(p => ({ ...p, [questionId]: optionIndex }));
  const handleNextQuestion = () => { if (currentQuestionIndex < quiz.questions.length - 1) setCurrentQuestionIndex(p => p + 1); };
  const handlePreviousQuestion = () => { if (currentQuestionIndex > 0) setCurrentQuestionIndex(p => p - 1); };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    try {
      const formattedAnswers = quiz.questions.reduce((answers, question, questionIndex) => {
        const optionIndex = selectedAnswers[question._id];
        if (optionIndex === undefined) return answers;
        const selectedAnswer = question.options?.[optionIndex];
        if (typeof selectedAnswer !== 'string') return answers;
        answers.push({ questionIndex, selectedAnswer });
        return answers;
      }, []);
      await quizService.submitQuiz(quizId, formattedAnswers);
      toast.success('Quiz submitted successfully!');
      navigate(`/quizzes/${quizId}/results`);
    } catch (error) {
      if (error?.error === 'Quiz already completed') { navigate(`/quizzes/${quizId}/results`, { replace: true }); return; }
      toast.error(error.message || error.error || 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center"><Spinner /></div>;
  if (!quiz || quiz.questions.length === 0) {
    return <div className="flex min-h-[60vh] items-center justify-center"><p className="text-slate-600">Quiz not found or has no questions.</p></div>;
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

  return (
    <motion.div className="mx-auto max-w-3xl" initial="hidden" animate="visible" variants={pageVariants}>
      {/* Header */}
      <motion.div variants={slideUp} className="relative mb-6 overflow-hidden rounded-3xl bg-indigo-600 p-6">
        <motion.div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-indigo-500/40"
          animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div className="pointer-events-none absolute left-1/3 bottom-0 h-20 w-32 rounded-full bg-indigo-400/30 blur-xl"
          animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative z-10">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                <Brain className="h-5 w-5 text-white" strokeWidth={2} />
              </div>
              <div>
                <h1 className="text-lg font-black text-white line-clamp-1">{quiz.title || 'Quiz'}</h1>
                <p className="text-xs text-indigo-200">{answeredCount} of {quiz.questions.length} answered</p>
              </div>
            </div>
            <motion.div key={currentQuestionIndex} initial={{ scale: 1.4, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }}
              className="rounded-xl bg-white/20 px-4 py-2 text-sm font-black text-white">
              {currentQuestionIndex + 1} / {quiz.questions.length}
            </motion.div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <motion.div className="h-full rounded-full bg-white"
              initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
          </div>
        </div>
      </motion.div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div key={currentQuestionIndex}
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="mb-6 overflow-hidden rounded-3xl border-2 border-slate-100 bg-white shadow-xl shadow-slate-200/40">
          <div className="border-b border-slate-100 p-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" strokeWidth={2.5} />
              <span className="text-xs font-bold text-indigo-700">Question {currentQuestionIndex + 1}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 leading-relaxed">{currentQuestion.question}</h3>
          </div>

          <div className="space-y-3 p-6">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswers[currentQuestion._id] === index;
              return (
                <motion.label key={index} whileHover={{ x: 4 }} whileTap={{ scale: 0.99 }}
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition-all duration-200 ${
                    isSelected ? 'border-indigo-500 bg-indigo-50 shadow-lg shadow-indigo-100/50' : 'border-slate-200 bg-white hover:border-indigo-200 hover:bg-indigo-50/40'
                  }`}>
                  <input type="radio" name={`q-${currentQuestion._id}`} value={index} checked={isSelected}
                    onChange={() => handleOptionChange(currentQuestion._id, index)} className="sr-only" />

                  <motion.div animate={isSelected ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.3 }}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black transition-all ${
                      isSelected ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-400/30' : 'bg-slate-100 text-slate-600 hover:bg-indigo-100 hover:text-indigo-700'
                    }`}>
                    {OPTION_LETTERS[index]}
                  </motion.div>

                  <span className={`flex-1 text-sm font-semibold ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{option}</span>

                  <AnimatePresence>
                    {isSelected && (
                      <motion.div initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}>
                        <CheckCircle2 className="h-5 w-5 text-indigo-600" strokeWidth={2.5} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.label>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <motion.div variants={slideUp} className="flex items-center justify-between gap-4">
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          onClick={handlePreviousQuestion} disabled={currentQuestionIndex === 0 || submitting}
          className="flex h-12 items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronLeft className="h-4 w-4" strokeWidth={2.5} /> Previous
        </motion.button>

        {isLastQuestion ? (
          <motion.button whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}
            onClick={handleSubmitQuiz} disabled={submitting}
            className="relative flex h-12 items-center gap-2 overflow-hidden rounded-2xl bg-indigo-600 px-8 text-sm font-black text-white shadow-2xl shadow-indigo-500/40 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
            <span className="relative z-10 flex items-center gap-2">
              {submitting ? (
                <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white" />Submitting...</>
              ) : (
                <><CheckCircle2 className="h-4 w-4" strokeWidth={2.5} />Submit Quiz</>
              )}
            </span>
            <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{ x: ['-100%', '100%'] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
          </motion.button>
        ) : (
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={handleNextQuestion} disabled={submitting}
            className="flex h-12 items-center gap-2 rounded-2xl bg-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-50">
            Next <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </motion.button>
        )}
      </motion.div>

      {/* Question dot map */}
      <motion.div variants={slideUp} className="mt-8 flex flex-wrap items-center justify-center gap-2">
        {quiz.questions.map((_, index) => {
          const isAnsweredQ = selectedAnswers.hasOwnProperty(quiz.questions[index]._id);
          const isCurrent = index === currentQuestionIndex;
          return (
            <motion.button key={index} onClick={() => setCurrentQuestionIndex(index)} disabled={submitting}
              whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }}
              className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-all ${
                isCurrent ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-400/30 scale-110' : isAnsweredQ ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              } disabled:opacity-50`}>
              {index + 1}
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
};

export default QuizTakePage;
