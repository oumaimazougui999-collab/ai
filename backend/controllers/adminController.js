import User from '../models/User.js';
import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import ChatHistory from '../models/ChatHistory.js';
import transporter from '../config/nodemailer.js';
import { getAdminFeedbackEmailTemplate } from '../utils/emailTemplates.js';
import fs from 'fs/promises';
import path from 'path';

const USER_ROLES = ['student', 'admin'];
const USER_STATUSES = ['active', 'suspended', 'banned'];
const ACTIVE_LIKE_STATUS_FILTER = [{ status: 'active' }, { status: { $exists: false } }, { status: null }];
const hasObservedFlashcardEvaluation = (card) => Boolean(card.isStarred) || Boolean(card.lastReviewed) || card.reviewCount > 0;
const formatShortChartDate = (value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const formatLongChartDate = (value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const getRecentDailyUserCounts = async (days = 7) => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - (days - 1));

    const results = await User.aggregate([
        {
            $match: {
                createdAt: { $gte: start },
            },
        },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                    day: { $dayOfMonth: '$createdAt' },
                },
                count: { $sum: 1 },
            },
        },
        {
            $sort: {
                '_id.year': 1,
                '_id.month': 1,
                '_id.day': 1,
            },
        },
    ]);

    return Array.from({ length: days }, (_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);

        const match = results.find((item) =>
            item._id.year === date.getFullYear() &&
            item._id.month === date.getMonth() + 1 &&
            item._id.day === date.getDate()
        );

        return {
            label: date.toLocaleDateString('en-US', { weekday: 'short' }),
            fullLabel: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            value: match?.count || 0,
        };
    });
};

const getRecentMonthlyUserCounts = async (months = 6) => {
    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);

    const start = new Date(currentMonth);
    start.setMonth(start.getMonth() - (months - 1));

    const results = await User.aggregate([
        {
            $match: {
                createdAt: { $gte: start },
            },
        },
        {
            $group: {
                _id: {
                    year: { $year: '$createdAt' },
                    month: { $month: '$createdAt' },
                },
                count: { $sum: 1 },
            },
        },
        {
            $sort: {
                '_id.year': 1,
                '_id.month': 1,
            },
        },
    ]);

    return Array.from({ length: months }, (_, index) => {
        const date = new Date(start);
        date.setMonth(start.getMonth() + index);

        const match = results.find((item) =>
            item._id.year === date.getFullYear() &&
            item._id.month === date.getMonth() + 1
        );

        return {
            label: date.toLocaleDateString('en-US', { month: 'short' }),
            fullLabel: date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            value: match?.count || 0,
        };
    });
};

const handleControllerError = (res, error, next) => {
    if (typeof next === 'function') {
        return next(error);
    }

    return res.status(error.statusCode || 500).json({
        success: false,
        error: error.message || 'Internal Server Error',
        statusCode: error.statusCode || 500,
    });
};

const removeDocumentFile = async (filePath) => {
    if (!filePath) {
        return;
    }

    const fileName = path.basename(filePath);
    const localFilePath = path.resolve('backend', 'uploads', 'documents', fileName);
    await fs.unlink(localFilePath).catch(() => {});
};

const formatUserResponse = (user, stats = null) => ({
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    status: user.status || 'active',
    profileImage: user.profileImage,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    ...(stats ? { stats } : {}),
});

const ensureAnotherActiveAdminExists = async (userId) => {
    const otherActiveAdmin = await User.findOne({
        _id: { $ne: userId },
        role: 'admin',
        $or: ACTIVE_LIKE_STATUS_FILTER,
    });

    return Boolean(otherActiveAdmin);
};

const getUserLearningSnapshot = async (userId) => {
    const [totalDocuments, totalFlashcardSets, totalQuizzes, completedQuizzes, documents, flashcardSets, completedQuizDocs, recentQuizzes] = await Promise.all([
        Document.countDocuments({ userId }),
        Flashcard.countDocuments({ userId }),
        Quiz.countDocuments({ userId }),
        Quiz.countDocuments({ userId, completedAt: { $ne: null } }),
        Document.find({ userId })
            .sort({ createdAt: -1 })
            .select('title fileName status createdAt lastaccessed'),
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

    const quizTrend = completedQuizDocs
        .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt))
        .slice(-6)
        .map((quiz) => ({
            label: formatShortChartDate(quiz.completedAt || quiz.createdAt),
            fullLabel: `${quiz.title} - ${formatLongChartDate(quiz.completedAt || quiz.createdAt)}`,
            value: Math.max(0, Math.min(Math.round(quiz.score || 0), 100)),
            rawScore: quiz.score,
            totalQuestions: quiz.totalQuestions,
            completedAt: quiz.completedAt,
        }));

    const flashcardBreakdown = [
        {
            label: 'Understood',
            value: understoodFlashcards,
            color: '#10b981',
        },
        {
            label: 'Reviewed',
            value: Math.max(selfEvaluatedFlashcards - understoodFlashcards, 0),
            color: '#06b6d4',
        },
        {
            label: 'Remaining',
            value: Math.max(totalFlashcards - selfEvaluatedFlashcards, 0),
            color: '#cbd5e1',
        },
    ];

    const masteryScore = Math.round((averageScore * 0.6) + (selfEvaluationPercentage * 0.4));

    const documentProgress = documents.map((document) => {
        const docId = document._id.toString();
        const docFlashcards = flashcardSets
            .filter((set) => set.documentId && set.documentId._id.toString() === docId)
            .flatMap((set) => set.cards);
        const docTotalFlashcards = docFlashcards.length;
        const docUnderstoodFlashcards = docFlashcards.filter((card) => card.isStarred).length;
        const docFlashcardPercentage = docTotalFlashcards > 0
            ? Math.round((docUnderstoodFlashcards / docTotalFlashcards) * 100)
            : 0;

        const docQuizzes = completedQuizDocs.filter((quiz) => quiz.documentId && quiz.documentId._id.toString() === docId);
        const docQuizAverage = docQuizzes.length > 0
            ? Math.round(docQuizzes.reduce((sum, quiz) => sum + quiz.score, 0) / docQuizzes.length)
            : 0;

        const docMasteryScore = docTotalFlashcards > 0 || docQuizzes.length > 0
            ? Math.round((docQuizAverage * 0.6) + (docFlashcardPercentage * 0.4))
            : 0;

        return {
            id: docId,
            title: document.title,
            fileName: document.fileName,
            status: document.status,
            createdAt: document.createdAt,
            lastAccessed: document.lastaccessed,
            progress: docMasteryScore,
            flashcardCount: docTotalFlashcards,
            understoodFlashcards: docUnderstoodFlashcards,
            quizCount: docQuizzes.length,
            averageQuizScore: docQuizAverage,
        };
    });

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
            masteryScore,
        },
        charts: {
            quizTrend,
            flashcardBreakdown,
        },
        documents: documentProgress,
        recentQuizzes: recentQuizzes.map((quiz) => ({
            id: quiz._id,
            title: quiz.title,
            score: quiz.score,
            totalQuestions: quiz.totalQuestions,
            completedAt: quiz.completedAt,
            createdAt: quiz.createdAt,
            document: quiz.documentId
                ? {
                    id: quiz.documentId._id,
                    title: quiz.documentId.title,
                }
                : null,
        })),
    };
};

export const getAdminOverview = async (req, res, next) => {
    try {
        const [totalUsers, totalAdmins, suspendedUsers, bannedUsers, totalDocuments, totalFlashcardSets, totalQuizzes, recentUsers, dailyUsers, monthlyUsers] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'admin' }),
            User.countDocuments({ status: 'suspended' }),
            User.countDocuments({ status: 'banned' }),
            Document.countDocuments(),
            Flashcard.countDocuments(),
            Quiz.countDocuments(),
            User.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select('username email role status createdAt'),
            getRecentDailyUserCounts(7),
            getRecentMonthlyUserCounts(6),
        ]);

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    totalUsers,
                    totalAdmins,
                    totalStudents: Math.max(totalUsers - totalAdmins, 0),
                    suspendedUsers,
                    bannedUsers,
                    totalDocuments,
                    totalFlashcardSets,
                    totalQuizzes,
                },
                userTimeline: {
                    daily: dailyUsers,
                    monthly: monthlyUsers,
                },
                recentUsers,
            },
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find()
            .sort({ createdAt: -1 })
            .select('username email role status profileImage createdAt updatedAt');

        const usersWithStats = await Promise.all(
            users.map(async (user) => {
                const [documentsCount, flashcardSetsCount, quizzesCount] = await Promise.all([
                    Document.countDocuments({ userId: user._id }),
                    Flashcard.countDocuments({ userId: user._id }),
                    Quiz.countDocuments({ userId: user._id }),
                ]);

                return {
                    ...formatUserResponse(user),
                    stats: {
                        documentsCount,
                        flashcardSetsCount,
                        quizzesCount,
                    },
                };
            })
        );

        res.status(200).json({
            success: true,
            data: usersWithStats,
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const getUserDetails = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select('username email role status profileImage createdAt updatedAt');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                statusCode: 404,
            });
        }

        const learning = await getUserLearningSnapshot(user._id);

        res.status(200).json({
            success: true,
            data: {
                user: formatUserResponse(user),
                learning,
            },
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const sendUserFeedbackEmail = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id)
            .select('username email role status');

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                statusCode: 404,
            });
        }

        const subject = req.body?.subject?.trim();
        const message = req.body?.message?.trim();

        if (!subject || !message) {
            return res.status(400).json({
                success: false,
                error: 'Subject and message are required',
                statusCode: 400,
            });
        }

        const learning = await getUserLearningSnapshot(user._id);
        const feedbackEmail = getAdminFeedbackEmailTemplate({
            adminName: req.user?.username || 'Admin',
            userName: user.username,
            subject,
            message,
            learning,
        });

        await transporter.sendMail({
            from: `"AI Assistant" <${process.env.SENDER_EMAIL || process.env.SMTP_USER}>`,
            to: user.email,
            subject: feedbackEmail.subject,
            text: feedbackEmail.text,
            html: feedbackEmail.html,
        });

        res.status(200).json({
            success: true,
            message: `Feedback email sent to ${user.email}`,
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const createUser = async (req, res, next) => {
    try {
        const { username, email, password, role = 'student' } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Username, email and password are required',
                statusCode: 400,
            });
        }

        if (!USER_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid role value',
                statusCode: 400,
            });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const trimmedUsername = username.trim();

        const [existingEmailUser, existingUsernameUser] = await Promise.all([
            User.findOne({ email: normalizedEmail }),
            User.findOne({ username: trimmedUsername }),
        ]);

        if (existingEmailUser || existingUsernameUser) {
            return res.status(400).json({
                success: false,
                error: existingEmailUser ? 'Email already exists' : 'Username already taken',
                statusCode: 400,
            });
        }

        let previousAdminId = null;

        if (role === 'admin') {
            const currentAdmin = await User.findOne({ role: 'admin' });

            if (currentAdmin) {
                currentAdmin.role = 'student';
                await currentAdmin.save();
                previousAdminId = currentAdmin._id.toString();
            }
        }

        const user = await User.create({
            username: trimmedUsername,
            email: normalizedEmail,
            password,
            role,
            status: 'active',
        });

        res.status(201).json({
            success: true,
            data: {
                user: formatUserResponse(user, {
                    documentsCount: 0,
                    flashcardSetsCount: 0,
                    quizzesCount: 0,
                }),
                previousAdminId,
            },
            message: 'User created successfully',
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const getAllDocuments = async (req, res, next) => {
    try {
        const documents = await Document.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'userId',
                    foreignField: '_id',
                    as: 'owner',
                },
            },
            {
                $lookup: {
                    from: 'flashcards',
                    localField: '_id',
                    foreignField: 'documentId',
                    as: 'flashcardSets',
                },
            },
            {
                $lookup: {
                    from: 'quizzes',
                    localField: '_id',
                    foreignField: 'documentId',
                    as: 'quizzes',
                },
            },
            {
                $addFields: {
                    owner: { $arrayElemAt: ['$owner', 0] },
                    flashcardCount: { $size: '$flashcardSets' },
                    quizCount: { $size: '$quizzes' },
                },
            },
            {
                $project: {
                    title: 1,
                    fileName: 1,
                    filePath: 1,
                    fileSize: 1,
                    status: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    uploadDate: 1,
                    flashcardCount: 1,
                    quizCount: 1,
                    owner: {
                        _id: '$owner._id',
                        username: '$owner.username',
                        email: '$owner.email',
                    },
                },
            },
            {
                $sort: { createdAt: -1 },
            },
        ]);

        res.status(200).json({
            success: true,
            count: documents.length,
            data: documents,
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const getAllFlashcards = async (req, res, next) => {
    try {
        const flashcards = await Flashcard.find()
            .populate('userId', 'username email')
            .populate('documentId', 'title')
            .sort({ createdAt: -1 });

        const flashcardsData = flashcards.map((flashcardSet) => ({
            id: flashcardSet._id,
            cardsCount: flashcardSet.cards.length,
            createdAt: flashcardSet.createdAt,
            updatedAt: flashcardSet.updatedAt,
            owner: flashcardSet.userId
                ? {
                    id: flashcardSet.userId._id,
                    username: flashcardSet.userId.username,
                    email: flashcardSet.userId.email,
                }
                : null,
            document: flashcardSet.documentId
                ? {
                    id: flashcardSet.documentId._id,
                    title: flashcardSet.documentId.title,
                }
                : null,
        }));

        res.status(200).json({
            success: true,
            count: flashcardsData.length,
            data: flashcardsData,
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const getAllQuizzes = async (req, res, next) => {
    try {
        const quizzes = await Quiz.find()
            .populate('userId', 'username email')
            .populate('documentId', 'title')
            .sort({ createdAt: -1 });

        const quizzesData = quizzes.map((quiz) => ({
            id: quiz._id,
            title: quiz.title,
            score: quiz.score,
            totalQuestions: quiz.totalQuestions,
            completedAt: quiz.completedAt,
            createdAt: quiz.createdAt,
            updatedAt: quiz.updatedAt,
            owner: quiz.userId
                ? {
                    id: quiz.userId._id,
                    username: quiz.userId.username,
                    email: quiz.userId.email,
                }
                : null,
            document: quiz.documentId
                ? {
                    id: quiz.documentId._id,
                    title: quiz.documentId.title,
                }
                : null,
        }));

        res.status(200).json({
            success: true,
            count: quizzesData.length,
            data: quizzesData,
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const updateUserRole = async (req, res, next) => {
    try {
        const { role } = req.body;

        if (!USER_ROLES.includes(role)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid role value',
                statusCode: 400,
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                statusCode: 404,
            });
        }

        const currentStatus = user.status || 'active';

        if (currentStatus !== 'active' && role === 'admin') {
            return res.status(400).json({
                success: false,
                error: 'Only active users can become admin',
                statusCode: 400,
            });
        }

        if (role === 'student' && user.role === 'admin') {
            const canDemoteAdmin = await ensureAnotherActiveAdminExists(user._id);

            if (!canDemoteAdmin) {
                return res.status(400).json({
                    success: false,
                    error: 'The platform must keep one unique admin',
                    statusCode: 400,
                });
            }
        }

        let previousAdminId = null;

        if (role === 'admin' && user.role !== 'admin') {
            const currentAdmin = await User.findOne({ role: 'admin' });

            if (currentAdmin && currentAdmin._id.toString() !== user._id.toString()) {
                currentAdmin.role = 'student';
                await currentAdmin.save();
                previousAdminId = currentAdmin._id.toString();
            }
        }

        user.role = role;
        await user.save();

        res.status(200).json({
            success: true,
            data: {
                ...formatUserResponse(user),
                previousAdminId,
            },
            message: role === 'admin'
                ? 'Admin transferred successfully'
                : 'User role updated successfully',
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const updateUserStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        if (!USER_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid status value',
                statusCode: 400,
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                statusCode: 404,
            });
        }

        if (user._id.toString() === req.user._id.toString() && status !== 'active') {
            return res.status(400).json({
                success: false,
                error: 'You cannot suspend or ban your own account',
                statusCode: 400,
            });
        }

        const currentStatus = user.status || 'active';

        if (user.role === 'admin' && currentStatus !== status && status !== 'active') {
            const canDisableAdmin = await ensureAnotherActiveAdminExists(user._id);

            if (!canDisableAdmin) {
                return res.status(400).json({
                    success: false,
                    error: 'At least one active admin must remain on the platform',
                    statusCode: 400,
                });
            }
        }

        user.status = status;
        await user.save();

        res.status(200).json({
            success: true,
            data: formatUserResponse(user),
            message: `User ${status} successfully`,
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found',
                statusCode: 404,
            });
        }

        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                error: 'You cannot delete your own account',
                statusCode: 400,
            });
        }

        if (user.role === 'admin') {
            const canDeleteAdmin = await ensureAnotherActiveAdminExists(user._id);

            if (!canDeleteAdmin) {
                return res.status(400).json({
                    success: false,
                    error: 'At least one active admin must remain on the platform',
                    statusCode: 400,
                });
            }
        }

        const documents = await Document.find({ userId: user._id }).select('filePath _id');

        await Promise.all(
            documents.map(async (document) => {
                await removeDocumentFile(document.filePath);
            })
        );

        await Promise.all([
            Document.deleteMany({ userId: user._id }),
            Flashcard.deleteMany({ userId: user._id }),
            Quiz.deleteMany({ userId: user._id }),
            ChatHistory.deleteMany({ userId: user._id }),
            user.deleteOne(),
        ]);

        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const deleteDocumentByAdmin = async (req, res, next) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found',
                statusCode: 404,
            });
        }

        await removeDocumentFile(document.filePath);

        await Promise.all([
            Flashcard.deleteMany({ documentId: document._id }),
            Quiz.deleteMany({ documentId: document._id }),
            ChatHistory.deleteMany({ documentId: document._id }),
            document.deleteOne(),
        ]);

        res.status(200).json({
            success: true,
            message: 'Document deleted successfully',
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const deleteFlashcardSetByAdmin = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findById(req.params.id);

        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                error: 'Flashcard set not found',
                statusCode: 404,
            });
        }

        await flashcardSet.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Flashcard set deleted successfully',
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};

export const deleteQuizByAdmin = async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: 'Quiz not found',
                statusCode: 404,
            });
        }

        await quiz.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Quiz deleted successfully',
        });
    } catch (error) {
        return handleControllerError(res, error, next);
    }
};
