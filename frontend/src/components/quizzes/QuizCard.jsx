import React from 'react';
import { Link } from 'react-router-dom';
import { Play, BarChart2, Trash2, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import moment from 'moment';

const QuizCard = ({ quiz, onDelete }) => {
    return (
        <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }}
            className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/60 flex flex-col justify-between">

            {/* Hover tint */}
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-indigo-50 opacity-0 transition-opacity group-hover:opacity-100" />

            <button onClick={e => { e.stopPropagation(); onDelete(quiz); }}
                className="absolute top-4 right-4 z-10 rounded-lg p-2 text-slate-300 transition hover:bg-red-50 hover:text-red-500 opacity-0 group-hover:opacity-100">
                <Trash2 className="h-4 w-4" strokeWidth={2} />
            </button>

            <div className="relative space-y-4">
                {/* Score badge */}
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5">
                    <Award className="h-3.5 w-3.5 text-indigo-600" strokeWidth={2.5} />
                    <span className="text-xs font-bold text-indigo-700">Score: {quiz?.score ?? '—'}</span>
                </div>

                <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-1 line-clamp-2" title={quiz.title}>
                        {quiz.title || `Quiz — ${moment(quiz.createdAt).format("MMM D, YYYY")}`}
                    </h3>
                    <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                        {moment(quiz.createdAt).format("MMM D, YYYY")}
                    </p>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                    <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                        {quiz.questions.length} {quiz.questions.length === 1 ? "Question" : "Questions"}
                    </span>
                </div>
            </div>

            <div className="relative mt-4">
                {quiz?.completedAt ? (
                    <Link to={`/quizzes/${quiz._id}/results`}>
                        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                            className="flex w-full h-10 items-center justify-center gap-2 rounded-xl border-2 border-slate-200 bg-white text-sm font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700">
                            <BarChart2 className="h-4 w-4" strokeWidth={2.5} /> View Results
                        </motion.button>
                    </Link>
                ) : (
                    <Link to={`/quizzes/${quiz._id}`}
                        className="group/btn relative flex w-full h-10 items-center justify-center gap-2 overflow-hidden rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700">
                        <Play className="h-4 w-4" strokeWidth={2.5} />
                        Start Quiz
                        <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                            animate={{ x: ['-100%', '100%'] }} transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }} />
                    </Link>
                )}
            </div>
        </motion.div>
    );
};

export default QuizCard;
