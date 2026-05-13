import express from 'express';
import protect from '../middleware/auth.js';
import {
  getConversationDetail,
  getConversations,
  sendMessage,
  startConversationFromDocument,
  toggleLikeMessage,
} from '../controllers/messageController.js';

const router = express.Router();

router.use(protect);

router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversationDetail);
router.post('/conversations/document/:documentId', startConversationFromDocument);
router.post('/conversations/:id/messages', sendMessage);
router.post('/messages/:messageId/like', toggleLikeMessage);

export default router;
