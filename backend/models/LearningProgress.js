import mongoose from 'mongoose';

const LEVELS = ['easy', 'medium', 'hard'];

const levelProgressSchema = new mongoose.Schema({
    summaryCompleted: {
        type: Boolean,
        default: false,
    },
    chatCompleted: {
        type: Boolean,
        default: false,
    },
    flashcardsPassed: {
        type: Boolean,
        default: false,
    },
    quizPassed: {
        type: Boolean,
        default: false,
    },
    unlockedAt: {
        type: Date,
        default: Date.now,
    },
    completedAt: {
        type: Date,
        default: null,
    },
}, { _id: false });

const learningProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
        required: true,
    },
    currentLevel: {
        type: String,
        enum: LEVELS,
        default: 'easy',
    },
    levelOrder: {
        type: [String],
        default: LEVELS,
    },
    levels: {
        easy: {
            type: levelProgressSchema,
            default: () => ({ unlockedAt: new Date() }),
        },
        medium: {
            type: levelProgressSchema,
            default: () => ({}),
        },
        hard: {
            type: levelProgressSchema,
            default: () => ({}),
        },
    },
    congratulationMessage: {
        type: String,
        default: '',
    },
}, { timestamps: true });

learningProgressSchema.index({ userId: 1, documentId: 1 }, { unique: true });

const LearningProgress = mongoose.model('LearningProgress', learningProgressSchema);

export default LearningProgress;
