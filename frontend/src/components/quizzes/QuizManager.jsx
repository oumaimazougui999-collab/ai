import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Brain, Sparkles, Clock } from "lucide-react";
import toast from "react-hot-toast";
import moment from "moment";

import quizService from "../../services/quizService";
import aiService from "../../services/aiService";
import Spinner from "../common/Spinner";
import Modal from "../common/Modal";
import QuizCard from "./QuizCard";

const QuizManager = ({ documentId, learningProgress }) => {
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    const [numQuestions, setNumQuestions] = useState(5);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [selectedQuiz, setSelectedQuiz] = useState(null);

    const fetchQuizzes = async () => {
        setLoading(true);
        try {
            const data = await quizService.getQuizzesForDocument(documentId);
            setQuizzes(data.data);
        } catch (error) {
            toast.error("Failed to fetch quizzes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (documentId) fetchQuizzes(); }, [documentId]);

    const handleGenerateQuiz = async (event) => {
        event.preventDefault();
        setGenerating(true);
        try {
            await aiService.generateQuiz(documentId, { numQuestions });
            toast.success("Quiz generated successfully!");
            setIsGenerateModalOpen(false);
            await fetchQuizzes();
        } catch (error) {
            toast.error(error.message || "Failed to generate quiz.");
        } finally {
            setGenerating(false);
        }
    };

    const handleDeleteRequest = (quiz) => { setSelectedQuiz(quiz); setIsDeleteModalOpen(true); };

    const handleConfirmDelete = async () => {
        if (!selectedQuiz) return;
        setDeleting(true);
        try {
            await quizService.deleteQuiz(selectedQuiz._id);
            toast.success(`${selectedQuiz.title || "Quiz"} deleted.`);
            setIsDeleteModalOpen(false);
            setSelectedQuiz(null);
            setQuizzes(prev => prev.filter(q => q._id !== selectedQuiz._id));
        } catch (error) {
            toast.error(error.message || "Failed to delete quiz.");
        } finally {
            setDeleting(false);
        }
    };

    const renderContent = () => {
        if (loading) return <div className="flex items-center justify-center py-16"><Spinner /></div>;

        if (quizzes.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                        <Brain className="h-8 w-8 text-indigo-600" strokeWidth={2} />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-slate-900">No Quizzes Yet</h3>
                    <p className="mb-7 max-w-sm text-sm text-slate-500">Generate a quiz from your document to test your knowledge.</p>
                    <motion.button whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}
                        onClick={() => setIsGenerateModalOpen(true)}
                        className="inline-flex h-12 items-center gap-2 rounded-xl bg-indigo-600 px-7 text-sm font-bold text-white shadow-xl shadow-indigo-500/30 transition hover:bg-indigo-700">
                        <Sparkles className="h-4 w-4" strokeWidth={2} /> Generate Quiz
                    </motion.button>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {quizzes.map(quiz => <QuizCard key={quiz._id} quiz={quiz} onDelete={handleDeleteRequest} />)}
            </div>
        );
    };

    return (
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/40">
            {/* Header */}
            <div className="relative overflow-hidden bg-indigo-600 px-6 py-5">
                <motion.div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/40"
                    animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
                <div className="relative z-10 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">
                            <Brain className="h-5 w-5 text-white" strokeWidth={2} />
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white">Quizzes</h3>
                            <p className="text-xs text-indigo-200">Test your knowledge from this document</p>
                        </div>
                    </div>
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setIsGenerateModalOpen(true)}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-white/20 px-4 text-sm font-bold text-white transition hover:bg-white/30">
                        <Plus className="h-4 w-4" strokeWidth={2.5} /> Generate Quiz
                    </motion.button>
                </div>
            </div>

            <div className="p-6">{renderContent()}</div>

            {/* Generate Modal */}
            <Modal isOpen={isGenerateModalOpen} onClose={() => setIsGenerateModalOpen(false)} title="Generate New Quiz">
                <form onSubmit={handleGenerateQuiz} className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">Number of Questions</label>
                        <div className="flex items-center gap-3">
                            {[5, 10, 15, 20].map(n => (
                                <motion.button key={n} type="button" whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.96 }}
                                    onClick={() => setNumQuestions(n)}
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold transition-all ${numQuestions === n ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'border-2 border-slate-200 bg-white text-slate-700 hover:border-indigo-300'}`}>
                                    {n}
                                </motion.button>
                            ))}
                            <input type="number" value={numQuestions} min="1" max="50"
                                onChange={e => setNumQuestions(Math.max(1, parseInt(e.target.value, 10) || 1))}
                                className="h-10 w-20 rounded-xl border-2 border-slate-200 px-3 text-sm font-bold text-slate-700 outline-none focus:border-indigo-400" />
                        </div>
                        <p className="mt-2 text-xs text-slate-400">Tip: 5–10 questions works great for a focused review.</p>
                    </div>
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setIsGenerateModalOpen(false)} disabled={generating}
                            className="h-11 rounded-xl border-2 border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 disabled:opacity-50">
                            Cancel
                        </button>
                        <motion.button type="submit" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} disabled={generating}
                            className="h-11 rounded-xl bg-indigo-600 px-6 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 disabled:opacity-50">
                            {generating ? (
                                <span className="flex items-center gap-2">
                                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white" />
                                    Generating...
                                </span>
                            ) : "Generate"}
                        </motion.button>
                    </div>
                </form>
            </Modal>

            {/* Delete Modal */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Delete Quiz">
                <div className="space-y-5">
                    <p className="text-sm text-slate-600">
                        Are you sure you want to delete <span className="font-bold text-slate-900">{selectedQuiz?.title || "this quiz"}</span>? This action cannot be undone.
                    </p>
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => setIsDeleteModalOpen(false)} disabled={deleting}
                            className="h-11 rounded-xl border-2 border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-300 disabled:opacity-50">
                            Cancel
                        </button>
                        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                            onClick={handleConfirmDelete} disabled={deleting}
                            className="h-11 rounded-xl bg-red-500 px-5 text-sm font-bold text-white shadow-lg shadow-red-400/30 transition hover:bg-red-600 disabled:opacity-50">
                            {deleting ? "Deleting..." : "Delete"}
                        </motion.button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default QuizManager;
