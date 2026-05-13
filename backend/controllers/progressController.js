import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import LearningProgress from '../models/LearningProgress.js';
import Quiz from '../models/Quiz.js';
import User from '../models/User.js';
import {
    ensureLearningProgress,
    markFlashcardsPassedForLevel,
    serializeLearningProgress,
} from '../utils/learningProgress.js';

const hasObservedFlashcardEvaluation = (card) => Boolean(card.isStarred) || Boolean(card.lastReviewed) || card.reviewCount > 0;
const formatChartDate = (value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const buildDashboardPayload = async (userId) => {
    const [
        totalDocuments,
        totalFlashcardSets,
        totalQuizzes,
        completedQuizzes,
        documents,
        flashcardSets,
        completedQuizDocs,
        recentQuizzes,
    ] = await Promise.all([
        Document.countDocuments({ userId }),
        Flashcard.countDocuments({ userId }),
        Quiz.countDocuments({ userId }),
        Quiz.countDocuments({ userId, completedAt: { $ne: null } }),
        Document.find({ userId })
            .sort({ lastaccessed: -1, createdAt: -1 })
            .select('title fileName lastaccessed createdAt status'),
        Flashcard.find({ userId }).populate('documentId', 'title'),
        Quiz.find({ userId, completedAt: { $ne: null } }).populate('documentId', 'title fileName'),
        Quiz.find({ userId })
            .sort({ completedAt: -1, createdAt: -1 })
            .limit(5)
            .populate('documentId', 'title fileName')
            .select('title score totalQuestions completedAt createdAt'),
    ]);

    let totalFlashcards = 0;
    let selfEvaluatedFlashcards = 0;
    let understoodFlashcards = 0;

    flashcardSets.forEach((set) => {
        totalFlashcards += set.cards.length;
        selfEvaluatedFlashcards += set.cards.filter((card) => hasObservedFlashcardEvaluation(card)).length;
        understoodFlashcards += set.cards.filter((card) => card.isStarred).length;
    });

    const selfEvaluationPercentage = totalFlashcards > 0
        ? Math.round((understoodFlashcards / totalFlashcards) * 100)
        : 0;

    const averageScore = completedQuizDocs.length > 0
        ? Math.round(completedQuizDocs.reduce((sum, quiz) => sum + quiz.score, 0) / completedQuizDocs.length)
        : 0;

    const masteryScore = Math.round((averageScore * 0.6) + (selfEvaluationPercentage * 0.4));
    const studyStreak = Math.floor(Math.random() * 7) + 1;

    const documentIds = documents.map((document) => document._id);
    const learningProgressEntries = await LearningProgress.find({
        userId,
        documentId: { $in: documentIds },
    });

    const learningProgressMap = new Map(
        learningProgressEntries.map((entry) => [entry.documentId.toString(), serializeLearningProgress(entry)])
    );

    const documentProgress = documents.map((document) => {
        const docId = document._id.toString();
        const docFlashcards = flashcardSets
            .filter((set) => set.documentId && set.documentId._id.toString() === docId)
            .flatMap((set) => set.cards);
        const docTotalFlashcards = docFlashcards.length;
        const docUnderstoodFlashcards = docFlashcards.filter((card) => card.isStarred).length;

        const docQuizzes = completedQuizDocs.filter((quiz) => quiz.documentId && quiz.documentId._id.toString() === docId);
        const docQuizAverage = docQuizzes.length > 0
            ? Math.round(docQuizzes.reduce((sum, quiz) => sum + quiz.score, 0) / docQuizzes.length)
            : 0;

        const learningProgress = learningProgressMap.get(docId);

        return {
            documentId: docId,
            documentTitle: document.title,
            fileName: document.fileName,
            status: document.status,
            createdAt: document.createdAt,
            lastAccessed: document.lastaccessed,
            progress: learningProgress?.overallCompletionPercent ?? 0,
            currentLevel: learningProgress?.currentLevel ?? 'easy',
            currentLevelLabel: learningProgress?.currentLevelLabel ?? 'Easy',
            currentStageLabel: learningProgress?.currentStageLabel ?? 'Summary',
            flashcardsReviewed: docUnderstoodFlashcards,
            flashcardsTotal: docTotalFlashcards,
            quizzesTaken: docQuizzes.length,
            averageQuizScore: docQuizAverage,
        };
    });

    const progressTimeline = documentProgress
        .slice()
        .sort((a, b) => new Date(a.lastAccessed || a.createdAt) - new Date(b.lastAccessed || b.createdAt))
        .map((document, index) => ({
            label: document.documentTitle.length > 14
                ? `${document.documentTitle.slice(0, 14)}...`
                : document.documentTitle,
            fullLabel: document.documentTitle,
            value: document.progress,
            order: index + 1,
            updatedAt: document.lastAccessed || document.createdAt,
        }));

    const recentDocuments = documents.slice(0, 5);

    const recentActivity = [
        ...recentDocuments.map((document) => ({
            id: `document-${document._id}`,
            type: 'document',
            title: document.title,
            subtitle: document.status === 'ready' ? 'Document ready to study' : `Status: ${document.status}`,
            date: document.lastaccessed || document.createdAt,
            link: `/documents/${document._id}`,
        })),
        ...recentQuizzes
            .filter((quiz) => quiz.completedAt)
            .map((quiz) => ({
                id: `quiz-${quiz._id}`,
                type: 'quiz',
                title: quiz.title,
                subtitle: `Score ${quiz.score || 0}% across ${quiz.totalQuestions || 0} questions`,
                date: quiz.completedAt || quiz.createdAt,
                link: `/quizzes/${quiz._id}/results`,
            })),
    ]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    return {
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
            masteryScore,
        },
        documentProgress,
        progressTimeline,
        recentActivity: {
            documents: recentDocuments,
            quizzes: recentQuizzes,
            feed: recentActivity,
        },
        charts: {
            quizTrend: completedQuizDocs
                .slice()
                .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt))
                .slice(-6)
                .map((quiz) => ({
                    label: formatChartDate(quiz.completedAt || quiz.createdAt),
                    value: Math.max(0, Math.min(Math.round(quiz.score || 0), 100)),
                    fullLabel: quiz.title,
                })),
        },
    };
};

export const getDashboard = async (req, res, next) => {
    try {
        const userId = req.user._id;
        await User.findById(userId).select('_id');
        const payload = await buildDashboardPayload(userId);

        res.status(200).json({
            success: true,
            data: payload,
        });
    } catch (error) {
        next(error);
    }
};

export const getDocumentLearningProgress = async (req, res, next) => {
    try {
        const progress = await ensureLearningProgress(req.user._id, req.params.documentId);

        res.status(200).json({
            success: true,
            data: serializeLearningProgress(progress),
        });
    } catch (error) {
        next(error);
    }
};

export const completeDocumentLevelPart = async (req, res, next) => {
    try {
        const { level, passed } = req.body;

        if (typeof passed !== 'boolean' || !level) {
            return res.status(400).json({
                success: false,
                error: 'Please provide level and passed status',
                statusCode: 400,
            });
        }

        const progress = await markFlashcardsPassedForLevel(
            req.user._id,
            req.params.documentId,
            level,
            passed
        );

        res.status(200).json({
            success: true,
            data: serializeLearningProgress(progress),
        });
    } catch (error) {
        next(error);
    }
};
