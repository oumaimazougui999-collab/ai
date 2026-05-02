import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import ChatHistory from '../models/ChatHistory.js';
import * as geminiService from '../utils/geminiService.js';
import { findRelevantChunks } from '../utils/textChunker.js';
import {
    ensureLearningProgress,
    markLevelPartComplete,
    serializeLearningProgress,
} from '../utils/learningProgress.js';

const DEFAULT_SUGGESTED_QUESTIONS = [
    'What are the main ideas in this document?',
    'Which concepts should I remember most?',
    'Can you explain the most important section simply?',
    'What details are most likely to matter later?',
];

const buildSuggestedQuestions = (questions = [], count = 4) => {
    const normalized = [];

    for (const question of questions) {
        const value = question?.trim();

        if (value && !normalized.includes(value)) {
            normalized.push(value);
        }
    }

    for (const fallbackQuestion of DEFAULT_SUGGESTED_QUESTIONS) {
        if (normalized.length >= count) {
            break;
        }

        if (!normalized.includes(fallbackQuestion)) {
            normalized.push(fallbackQuestion);
        }
    }

    return normalized.slice(0, count);
};


export const generateFlashcards = async (req, res, next) => {
    try {
        const { documentId ,count=10} = req.body;
        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: "Please provide a document ID",
                statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'ready'
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: "Document not found or not ready",
                statusCode: 404
            });
        }
        
        const existingFlashcardSets = await Flashcard.find({
            userId: req.user._id,
            documentId: document._id,
        }).select('cards createdAt');

        const existingCards = existingFlashcardSets.flatMap((set) => set.cards || []);
        const cards = await geminiService.generateFlashcards(
            document.extractedText,
            parseInt(count),
            {
                existingCards,
                variationSeed: `${document._id}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
            }
        );
        
        const flashcardSet = await Flashcard.create({
            userId: req.user._id,
            documentId: document._id,
            cards: cards.map(card => ({
                topic: card.topic || document.title,
                question: card.question,
                answer: card.answer,
                reviewCount: 0,
                isStarred: false
            }))
        });
        res.status(201).json({
            success: true,
            data: flashcardSet,
            message: "Flashcards generated successfully",
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Generate quiz from document
// @route   POST /api/ai/generate-quiz
// @access  Private
export const generateQuiz = async (req, res, next) => {

    try {
        const { documentId ,numQuestions =5,title} = req.body;
        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: "Please provide a document ID",
                statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'ready'
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: "Document not found or not ready",
                statusCode: 404
            });
        }
        if (!document.extractedText?.trim()) {
            return res.status(400).json({
                success: false,
                error: "Document text is not available yet. Please wait for processing to finish and try again.",
                statusCode: 400
            });
        }
        const existingQuizzes = await Quiz.find({
            userId: req.user._id,
            documentId: document._id,
        }).select('questions createdAt');

        const existingQuestions = existingQuizzes.flatMap((quiz) => quiz.questions || []);
        const questions=await geminiService.generateQuiz(
            document.extractedText,
            parseInt(numQuestions),
            {
                existingQuestions,
                variationSeed: `${document._id}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
            }
        );
        if (!questions.length) {
            return res.status(400).json({
                success: false,
                error: "No valid quiz questions could be generated from this document.",
                statusCode: 400
            });
        }
        const quiz = await Quiz.create({
            userId: req.user._id,
            documentId: document._id,
            title:title || `${document.title} Quiz`,
            questions: questions.map((question) => ({
                ...question,
                topic: question.topic || document.title,
            })),
            totalQuestions: questions.length,
            userAnswers: [],
            score: 0,
        });
        res.status(201).json({
            success: true,
            data: quiz,
            message: "Quiz generated successfully",
        });
    }

    catch (error) {
        next(error);
}};

// @desc    Generate document summary
// @route   POST /api/ai/generate-summary
// @access  Private
export const generateSummary = async (req, res, next) => {
    try{
        const { documentId } = req.body;
        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: "Please provide a document ID",
                statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'ready'
        });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: "Document not found or not ready",
                statusCode: 404
            });
        }
        if (!document.extractedText?.trim() && !(document.chunks && document.chunks.length)) {
            return res.status(400).json({
                success: false,
                error: "Document text is not available yet. Please wait for processing to finish and try again.",
                statusCode: 400
            });
        }
        const progress = await ensureLearningProgress(req.user._id, document._id);
        const levelKey = progress.currentLevel;
        const summary = await geminiService.generateSummary({
            title: document.title,
            text: document.extractedText,
            chunks: document.chunks,
            level: levelKey,
        });
        const updatedProgress = await markLevelPartComplete(req.user._id, document._id, 'summaryCompleted');
        res.status(200).json({
            success: true,
            data: {
                documentId: document._id,
                title: document.title,
                summary,
                level: levelKey,
                learningProgress: serializeLearningProgress(updatedProgress),
            } ,
            message: "Summary generated successfully",
        });
     }

  catch (error) {
    next(error)}
};

// @desc    Generate warm audio script from an existing summary
// @route   POST /api/ai/generate-audio-summary
// @access  Private
export const generateAudioSummary = async (req, res, next) => {
    try {
        const { summaryText } = req.body;

        if (!summaryText || !summaryText.trim()) {
            return res.status(400).json({
                success: false,
                error: "Please provide summary text",
                statusCode: 400
            });
        }

        const audioScript = await geminiService.generateAudioSummaryScript(summaryText.trim());

        res.status(200).json({
            success: true,
            data: {
                audioScript
            },
            message: "Audio summary generated successfully",
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Chat with document
// @route   POST /api/ai/chat
// @access  Private
export const chat = async (req, res, next) => {
        try {
    const { documentId, question } = req.body;

    if (!documentId || !question) {
        return res.status(400).json({
            success: false,
            error: "Please provide document ID and question",
            statusCode: 400,
        });
    }
    const document = await Document.findOne({
        _id: documentId,
        userId: req.user._id,
        status: 'ready'

});
    if (!document) {
        return res.status(404).json({
            success: false,
            error: "Document not found or not ready",
            statusCode: 404,
        });
    }
    const progress = await ensureLearningProgress(req.user._id, document._id);
    const levelKey = progress.currentLevel;
    const relevantChunks = findRelevantChunks(document.chunks, question, 3);
    const chunkIndices = relevantChunks.map(c => c.chunkIndex);
    let chatHistory = await ChatHistory.findOne ({
        userId: req.user._id,
        documentId: document._id,
    });
    if (!chatHistory) {
        chatHistory = await ChatHistory.create({
            userId: req.user._id,
            documentId: document._id,
            messages: [],
        });
    }
    const answer = await geminiService.chatWithContext(question, relevantChunks, levelKey);
    chatHistory.messages.push({
       role: 'user',
         content: question,
         timestamp: new Date(),
         relevantChunks: []
    },
    {
        role: 'assistant',
        content: answer,
        timestamp: new Date(),
        relevantChunks: chunkIndices}
    );
    await chatHistory.save();
    const updatedProgress = await markLevelPartComplete(req.user._id, document._id, 'chatCompleted');
    res.status(200).json({
        success: true,
        data: {
            question,
            answer,
            relevantChunks: chunkIndices,
            chatHistoryId: chatHistory._id,
            level: levelKey,
            learningProgress: serializeLearningProgress(updatedProgress),
        },
        message: "response generated successfully",
    })
    ;
} catch (error) {
    next(error);    
    }
};

// @desc    Generate suggested chat questions from document
// @route   GET /api/ai/suggested-questions/:documentId
// @access  Private
export const getSuggestedQuestions = async (req, res, next) => {
    try {
        const { documentId } = req.params;

        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: "Please provide document ID",
                statusCode: 400
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'ready'
        }).select('title extractedText chunks');

        if (!document) {
            return res.status(404).json({
                success: false,
                error: "Document not found or not ready",
                statusCode: 404
            });
        }

        const documentText = document.extractedText?.trim()
            || document.chunks.map((chunk) => chunk.content).join('\n\n');

        const progress = await ensureLearningProgress(req.user._id, document._id);
        const levelKey = progress.currentLevel;
        let generatedQuestions = [];

        if (documentText) {
            try {
                generatedQuestions = await geminiService.generateSuggestedQuestions(document.title, documentText, 4, levelKey);
            } catch (error) {
                console.error('Failed to generate suggested questions:', error);
            }
        }

        res.status(200).json({
            success: true,
            data: buildSuggestedQuestions(generatedQuestions, 4),
            level: levelKey,
            message: "Suggested questions generated successfully",
        });
    } catch (error) {
        next(error);
    }
};



// @desc    Explain concept from document
// @route   POST /api/ai/explain-concept
// @access  Private
export const explainConcept = async (req, res, next) => {
    try {
        const { documentId, concept } = req.body;
        if (!documentId || !concept) {
            return res.status(400).json({
                success: false,
                error: "Please provide document ID and concept",
                statusCode: 400
            });
        }
        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'ready'
    });
        if (!document) {
            return res.status(404).json({
                success: false,
                error: "Document not found or not ready",
                statusCode: 404
            });
        }
        const progress = await ensureLearningProgress(req.user._id, document._id);
        const levelKey = progress.currentLevel;
        const relevantChunks = findRelevantChunks(document.chunks, concept, 3);
        const context = relevantChunks.map(c => c.content).join('\n\n');
        const explanation = await geminiService.explainConcept(concept, context, levelKey);
        res.status(200).json({
            success: true,
            data: {
                concept,
                explanation,
                relevantChunks: relevantChunks.map(c => c.chunkIndex),
                level: levelKey,
            },
            message: "Concept explained successfully"
        });
    } catch (error) {
        next(error);
    }


};

// @desc    Get chat history for a document
// @route   GET /api/ai/chat-history/:documentId
// @access  Private
export const getChatHistory = async (req, res, next) => {
    try {
        const { documentId } = req.params;
       if (!documentId) {
            return res.status(400).json({
                success: false,
                error: "Please provide document ID",    
                statusCode: 400
            });
        }
        const chatHistory = await ChatHistory.findOne({
            userId: req.user._id,
            documentId: documentId,
        }).select('messages');
        if (!chatHistory) {
           
                return res.status(200).json({
                    success: true,
                    data: [],
                    message: "No chat history found for this document",
                });
        }
        res.status(200).json({
            success: true,
            data: chatHistory.messages,
            message: "Chat history retrieved successfully",
        });
    }catch (error) {
        next(error);
    }       

};
