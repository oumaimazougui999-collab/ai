import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';

const getConversations = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.MESSAGES.GET_CONVERSATIONS);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to load conversations' };
  }
};

const getConversation = async (conversationId) => {
  try {
    const response = await axiosInstance.get(API_PATHS.MESSAGES.GET_CONVERSATION(conversationId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to load conversation' };
  }
};

const startConversationFromDocument = async (documentId) => {
  try {
    const response = await axiosInstance.post(API_PATHS.MESSAGES.START_FROM_DOCUMENT(documentId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to start conversation' };
  }
};

const sendMessage = async (conversationId, payload) => {
  try {
    const response = await axiosInstance.post(API_PATHS.MESSAGES.SEND_MESSAGE(conversationId), payload);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to send message' };
  }
};

const toggleLikeMessage = async (messageId) => {
  try {
    const response = await axiosInstance.post(API_PATHS.MESSAGES.TOGGLE_LIKE(messageId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to like message' };
  }
};

const messageService = {
  getConversations,
  getConversation,
  startConversationFromDocument,
  sendMessage,
  toggleLikeMessage,
};

export default messageService;
