import LearningProgress from '../models/LearningProgress.js';

export const LEVELS = ['easy', 'medium', 'hard'];
export const LEVEL_NUMBER_MAP = {
    easy: 1,
    medium: 2,
    hard: 3,
};
export const LEVEL_LABELS = {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
};
export const PART_SEQUENCE = [
    'summaryCompleted',
    'chatCompleted',
    'flashcardsPassed',
    'quizPassed',
];
export const PART_LABELS = {
    summaryCompleted: 'Summary',
    chatCompleted: 'Chat',
    flashcardsPassed: 'Flashcards',
    quizPassed: 'Quiz',
};

const buildCongratulationMessage = (level) => `Congratulations! You passed level ${level}.`;

export const ensureLearningProgress = async (userId, documentId) => {
    let progress = await LearningProgress.findOne({ userId, documentId });

    if (!progress) {
        progress = await LearningProgress.create({
            userId,
            documentId,
        });
    }

    return progress;
};

export const getCurrentLevelProgress = (progress) => progress?.levels?.[progress.currentLevel];

export const isLevelCompleted = (levelProgress = {}) => (
    levelProgress.summaryCompleted
    && levelProgress.chatCompleted
    && levelProgress.flashcardsPassed
    && levelProgress.quizPassed
);

export const markLevelPartComplete = async (userId, documentId, partKey) => {
    const progress = await ensureLearningProgress(userId, documentId);
    const levelKey = progress.currentLevel;

    progress.levels[levelKey][partKey] = true;

    if (isLevelCompleted(progress.levels[levelKey])) {
        progress.levels[levelKey].completedAt = progress.levels[levelKey].completedAt || new Date();
        progress.congratulationMessage = buildCongratulationMessage(levelKey);

        const currentIndex = LEVELS.indexOf(levelKey);
        const nextLevel = LEVELS[currentIndex + 1];

        if (nextLevel) {
            progress.currentLevel = nextLevel;
        progress.levels[nextLevel].unlockedAt = progress.levels[nextLevel].unlockedAt || new Date();
        }
    }

    await progress.save();
    return progress;
};

export const serializeLearningProgress = (progress) => {
    if (!progress) {
        return null;
    }

    const currentLevel = progress.currentLevel || LEVELS[0];
    const totalParts = LEVELS.length * PART_SEQUENCE.length;
    let completedParts = 0;

    const serializedLevels = LEVELS.reduce((accumulator, levelKey, index) => {
        const rawLevel = progress.levels?.[levelKey] || {};
        const unlocked = index === 0 || Boolean(rawLevel.unlockedAt) || LEVELS.indexOf(currentLevel) >= index;
        const parts = PART_SEQUENCE.reduce((partAccumulator, partKey) => {
            const completed = Boolean(rawLevel[partKey]);

            if (completed) {
                completedParts += 1;
            }

            partAccumulator[partKey] = {
                key: partKey,
                label: PART_LABELS[partKey],
                completed,
            };
            return partAccumulator;
        }, {});

        const completionCount = PART_SEQUENCE.filter((partKey) => parts[partKey].completed).length;

        accumulator[levelKey] = {
            key: levelKey,
            label: LEVEL_LABELS[levelKey],
            unlocked,
            isCurrent: currentLevel === levelKey,
            completed: isLevelCompleted(rawLevel),
            completionPercent: Math.round((completionCount / PART_SEQUENCE.length) * 100),
            unlockedAt: rawLevel.unlockedAt || null,
            completedAt: rawLevel.completedAt || null,
            requiredKnownCount: 7,
            parts,
        };

        return accumulator;
    }, {});

    const currentLevelDetails = serializedLevels[currentLevel];
    const currentStageKey = PART_SEQUENCE.find(
        (partKey) => !currentLevelDetails?.parts?.[partKey]?.completed
    ) || null;

    return {
        _id: progress._id,
        userId: progress.userId,
        documentId: progress.documentId,
        currentLevel,
        currentLevelLabel: LEVEL_LABELS[currentLevel],
        levelOrder: progress.levelOrder || LEVELS,
        congratulationMessage: progress.congratulationMessage || '',
        overallCompletionPercent: Math.round((completedParts / totalParts) * 100),
        currentStageKey,
        currentStageLabel: currentStageKey ? PART_LABELS[currentStageKey] : null,
        levels: serializedLevels,
        partsOrder: PART_SEQUENCE.map((partKey) => ({
            key: partKey,
            label: PART_LABELS[partKey],
        })),
    };
};

export const markFlashcardsPassedForLevel = async (userId, documentId, levelKey, passed) => {
    const progress = await ensureLearningProgress(userId, documentId);

    progress.levels[levelKey].flashcardsPassed = passed;

    if (passed && progress.currentLevel === levelKey && isLevelCompleted(progress.levels[levelKey])) {
        progress.levels[levelKey].completedAt = progress.levels[levelKey].completedAt || new Date();
        progress.congratulationMessage = buildCongratulationMessage(levelKey);

        const currentIndex = LEVELS.indexOf(levelKey);
        const nextLevel = LEVELS[currentIndex + 1];

        if (nextLevel) {
            progress.currentLevel = nextLevel;
            progress.levels[nextLevel].unlockedAt = progress.levels[nextLevel].unlockedAt || new Date();
        }
    }

    await progress.save();
    return progress;
};

export const markQuizPassedForLevel = async (userId, documentId, levelKey, passed) => {
    const progress = await ensureLearningProgress(userId, documentId);

    progress.levels[levelKey].quizPassed = passed;

    if (passed && progress.currentLevel === levelKey && isLevelCompleted(progress.levels[levelKey])) {
        progress.levels[levelKey].completedAt = progress.levels[levelKey].completedAt || new Date();
        progress.congratulationMessage = buildCongratulationMessage(levelKey);

        const currentIndex = LEVELS.indexOf(levelKey);
        const nextLevel = LEVELS[currentIndex + 1];

        if (nextLevel) {
            progress.currentLevel = nextLevel;
            progress.levels[nextLevel].unlockedAt = progress.levels[nextLevel].unlockedAt || new Date();
        }
    }

    await progress.save();
    return progress;
};
