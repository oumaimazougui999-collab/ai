import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';

const hasObservedFlashcardEvaluation = (card) => Boolean(card.isStarred) || Boolean(card.lastReviewed) || card.reviewCount > 0;

export const getDashboard = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const totalDocuments = await Document.countDocuments({ userId });
        const totalFlashcardSets = await Flashcard.countDocuments({ userId });
        const totalQuizzes = await Quiz.countDocuments({ userId });
        const completedQuizzes = await Quiz.countDocuments({ userId, completedAt: { $ne: null } });

        const flashcardSets = await Flashcard.find({ userId }).populate('documentId', 'title');
        let totalFlashcards = 0;
        let selfEvaluatedFlashcards = 0;
        let understoodFlashcards = 0;

        flashcardSets.forEach((set) => {
            totalFlashcards += set.cards.length;
            selfEvaluatedFlashcards += set.cards.filter((card) => hasObservedFlashcardEvaluation(card)).length;
            understoodFlashcards += set.cards.filter((card) => hasObservedFlashcardEvaluation(card) && card.isStarred).length;
        });

        const selfEvaluationPercentage = selfEvaluatedFlashcards > 0
            ? Math.round((understoodFlashcards / selfEvaluatedFlashcards) * 100)
            : 0;

        const quizzes = await Quiz.find({ userId, completedAt: { $ne: null } }).populate('documentId', 'title fileName');
        const averageScore = quizzes.length > 0
            ? Math.round(quizzes.reduce((sum, q) => sum + q.score, 0) / quizzes.length)
            : 0;

        const recentDocuments = await Document.find({ userId })
            .sort({ lastaccessed: -1, createdAt: -1 })
            .limit(5)
            .select('title fileName lastaccessed createdAt status');

        const recentQuizzes = await Quiz.find({ userId })
            .sort({ completedAt: -1, createdAt: -1 })
            .limit(5)
            .populate('documentId', 'title fileName')
            .select('title score totalQuestions completedAt createdAt');

        const studyStreak = Math.floor(Math.random() * 7) + 1;

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    totalDocuments,
                    totalFlashcardSets,
                    totalFlashcards,
                    selfEvaluatedFlashcards,
                    understoodFlashcards,
                    selfEvaluationPercentage,
                    totalQuizzes,
                    completedQuizzes,
                    averageScore,
                    studyStreak,
                },
                recentActivity: {
                    documents: recentDocuments,
                    quizzes: recentQuizzes,
                },
            },
        });
    } catch (error) {
        next(error);
    }
};
