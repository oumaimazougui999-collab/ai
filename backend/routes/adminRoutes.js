import express from 'express';
import protect, { authorizeRoles } from '../middleware/auth.js';
import {
    createUser,
    deleteDocumentByAdmin,
    deleteFlashcardSetByAdmin,
    deleteQuizByAdmin,
    deleteUser,
    getAllFlashcards,
    getAdminOverview,
    getAllDocuments,
    getAllQuizzes,
    getUsers,
    getUserDetails, 
    sendUserFeedbackEmail,
    updateUserRole,
    updateUserStatus,
} from '../controllers/adminController.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getUsers);
router.get('/users/:id/details', getUserDetails);
router.post('/users/:id/feedback', sendUserFeedbackEmail);
router.post('/users', createUser);
router.get('/documents', getAllDocuments);
router.delete('/documents/:id', deleteDocumentByAdmin);
router.get('/flashcards', getAllFlashcards);
router.delete('/flashcards/:id', deleteFlashcardSetByAdmin);
router.get('/quizzes', getAllQuizzes);
router.delete('/quizzes/:id', deleteQuizByAdmin);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

export default router;
