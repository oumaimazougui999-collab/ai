import express from 'express';
import {
    getAllNotes,
    getNote,
    createNote,
    updateNote,
    deleteNote,
    togglePinNote,
    generateNotes,
    getNoteStats,
} from '../controllers/noteController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/stats', getNoteStats);
router.get('/', getAllNotes);
router.get('/:id', getNote);
router.post('/', createNote);
router.post('/generate', generateNotes);
router.put('/:id', updateNote);
router.put('/:id/pin', togglePinNote);
router.delete('/:id', deleteNote);

export default router;
