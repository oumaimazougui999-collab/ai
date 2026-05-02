import express from 'express';
import {
    getDashboard,
    getDocumentLearningProgress,
    completeDocumentLevelPart,
} from '../controllers/progressController.js';
import protect from '../middleware/auth.js';
const router = express.Router();
router.use(protect);
router.get('/dashboard', getDashboard);
router.get('/documents/:documentId/learning', getDocumentLearningProgress);
router.post('/documents/:documentId/learning/flashcards-pass', completeDocumentLevelPart);
export default router;
