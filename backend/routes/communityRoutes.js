import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import protect from '../middleware/auth.js';
import {
    uploadCommunityDocument,
    getCommunityDocuments,
    getCommunityDocumentById,
    updateCommunityDocument,
    deleteCommunityDocument,
    toggleLikeDocument,
    addComment,
    getComments,
    likeComment,
    deleteComment,
    getSubjects,
    getTags,
} from '../controllers/communityController.js';

const router = express.Router();

const uploadDir = path.resolve('uploads/community');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});
const upload = multer({
    storage,
    limits: { fileSize: 50 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ['.pdf', '.doc', '.docx', '.txt', '.ppt', '.pptx'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) cb(null, true);
        else cb(new Error('Only PDF, DOC, DOCX, TXT, PPT, PPTX files are allowed'));
    },
});

router.get('/documents', getCommunityDocuments);
router.get('/subjects', getSubjects);
router.get('/tags', getTags);
router.get('/documents/:id', getCommunityDocumentById);
router.post('/documents', protect, upload.single('file'), uploadCommunityDocument);
router.put('/documents/:id', protect, updateCommunityDocument);
router.delete('/documents/:id', protect, deleteCommunityDocument);
router.post('/documents/:id/like', protect, toggleLikeDocument);
router.get('/documents/:id/comments', getComments);
router.post('/documents/:id/comments', protect, addComment);
router.post('/comments/:commentId/like', protect, likeComment);
router.delete('/comments/:commentId', protect, deleteComment);

export default router;
