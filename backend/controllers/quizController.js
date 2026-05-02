import Quiz from '../models/Quiz.js';
import { markQuizPassedForLevel, ensureLearningProgress, serializeLearningProgress } from '../utils/learningProgress.js';

const normalizeQuizAnswer = (value = '') => value.trim().toLowerCase();

const resolveCorrectAnswerText = (question) => {
    const rawCorrectAnswer = question.correctAnswer?.trim() || '';
    const directMatch = question.options.find(
        (option) => normalizeQuizAnswer(option) === normalizeQuizAnswer(rawCorrectAnswer)
    );

    if (directMatch) {
        return directMatch;
    }

    const optionRefMatch = rawCorrectAnswer.match(/^O?([1-4])$/i);
    if (optionRefMatch) {
        const optionIndex = Number(optionRefMatch[1]) - 1;
        return question.options[optionIndex] || rawCorrectAnswer;
    }

    return rawCorrectAnswer;
};
export const getQuizzes = async (req, res, next) => {
try {
    const quizzes = await Quiz.find({
        userId: req.user._id,
        documentId: req.params.documentId
    })
     .populate('documentId', 'title fileName')
     .sort({ createdAt: -1 });
    res.status(200).json({
        success: true,
        count: quizzes.length,
        data: quizzes
    });
}
catch (error) {
    next(error);
}  
};
export const getQuizById = async (req, res, next) => {
try {   const quiz = await Quiz.findOne({
    _id: req.params.id,
    userId: req.user._id
});
if (!quiz) {
    return res.status(404).json({
        success: false,
        error: 'Quiz not found',
        statusCode: 404
    });

}
res.status(200).json({
    success: true,
    data: quiz
});
}
catch (error) {
    next(error);    
}
};
export const submitQuiz = async (req, res, next) => {
    try{
        const {answers} = req.body;
        if(!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                error: "Please provide an array of answers",
                statusCode: 400
            });
        }
        const quiz = await Quiz.findOne({
            _id: req.params.id,
            userId: req.user._id
    });
        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: "Quiz not found",
                statusCode: 404
            });
        }
        if(quiz.completedAt)
        {
            return res.status(400).json({
                success: false,
                error: "Quiz already completed",
                statusCode: 400
            });
        }
        let correctCount = 0;
        const userAnswers = [];
        answers.forEach((answer, index) => {
            const{ questionIndex, selectedAnswer } = answer;
            if(questionIndex< quiz.questions.length) {
                const question = quiz.questions[questionIndex];
                const correctAnswerText = resolveCorrectAnswerText(question);
                const isCorrect = normalizeQuizAnswer(selectedAnswer) === normalizeQuizAnswer(correctAnswerText);
                if (isCorrect) correctCount++;
                userAnswers.push({
                   questionIndex,
                   selectedAnswer,
                   isCorrect,
                   answeredAt : new Date()

                });
            }
        });
        const score = Math.round((correctCount/quiz.totalQuestions) * 100);
        quiz.userAnswers = userAnswers;
        quiz.score = score;
        quiz.completedAt = new Date();
        await quiz.save();
        const updatedProgress = await markQuizPassedForLevel(
            req.user._id,
            quiz.documentId,
            quiz.level || 'easy',
            score >= 70
        );
        res.status(200).json({
            success: true,
            data: {
                quizId: quiz._id,
                score,
                correctCount,
                totalQuestions: quiz.totalQuestions,
                percentage: score,
                userAnswers,
                learningProgress: serializeLearningProgress(updatedProgress),
            },
            message: "Quiz submitted successfully"
        });

     } catch (error) {
        next(error);
}
};

export const getQuizResults = async (req, res, next) => {
 try {   const quiz = await Quiz.findOne({
    _id: req.params.id,
    userId: req.user._id
}).populate('documentId', 'title');
if (!quiz) {
    return res.status(404).json({
        success: false,
        error: "Quiz not found",
        statusCode: 404
    });
}
if (!quiz.completedAt) {
    return res.status(400).json({
        success: false, 
        error: "Quiz not completed yet",
        statusCode: 400
    });
}
const detailedResults = quiz.questions.map((question, index) => {
    const userAnswer = quiz.userAnswers.find(a => a.questionIndex === index);
    const correctAnswerText = resolveCorrectAnswerText(question);
    return {
        questionIndex: index,
        question: question.question,
        options: question.options,
        correctAnswer: correctAnswerText,
        selectedAnswer: userAnswer ?.selectedAnswer ||null,
        isCorrect: userAnswer ?.isCorrect || false,
        explanation: question.explanation 
    };
});
res.status(200).json({
    success: true,
    data: {
        quiz: {
       id: quiz._id,
       title: quiz.title,
       document: quiz.documentId,
       score: quiz.score,
         totalQuestions: quiz.totalQuestions,
       completedAt: quiz.completedAt
    },
    results: detailedResults,
    learningProgress: serializeLearningProgress(await ensureLearningProgress(req.user._id, quiz.documentId)),
 }
 });
}catch (error) {
    next(error);
}
};

export const deleteQuiz = async (req, res, next) => {
    try {
        const quiz = await Quiz.findOne({
            _id: req.params.id,
            userId: req.user._id
        });
        if (!quiz) {
            return res.status(404).json({
                success: false,
                error: "Quiz not found",
                statusCode: 404
            });
        }
        await quiz.deleteOne();
        res.status(200).json({
            success: true,
            message: "Quiz deleted successfully"
});
    } catch (error) {next(error);
    }};
