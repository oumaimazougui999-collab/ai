import express from 'express';
import protect from '../middleware/auth.js';
import { addExam, getExams, deleteExam } from '../controllers/examController.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(protect);

router.route('/')
    .post(addExam)
    .get(getExams);

router.route('/:id')
    .delete(deleteExam);

export default router;
