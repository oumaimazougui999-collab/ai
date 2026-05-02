import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

const getOverview = async () => {
    try {
        const response = await axiosInstance.get(API_PATHS.ADMIN.GET_OVERVIEW);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const getUsers = async () => {
    try {
        const response = await axiosInstance.get(API_PATHS.ADMIN.GET_USERS);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const getUserDetails = async (id) => {
    try {
        const response = await axiosInstance.get(API_PATHS.ADMIN.GET_USER_DETAILS(id));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const sendUserFeedback = async (id, payload) => {
    try {
        const response = await axiosInstance.post(API_PATHS.ADMIN.SEND_USER_FEEDBACK(id), payload);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const getDocuments = async () => {
    try {
        const response = await axiosInstance.get(API_PATHS.ADMIN.GET_DOCUMENTS);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const deleteDocument = async (id) => {
    try {
        const response = await axiosInstance.delete(API_PATHS.ADMIN.DELETE_DOCUMENT(id));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const getFlashcards = async () => {
    try {
        const response = await axiosInstance.get(API_PATHS.ADMIN.GET_FLASHCARDS);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const deleteFlashcard = async (id) => {
    try {
        const response = await axiosInstance.delete(API_PATHS.ADMIN.DELETE_FLASHCARD(id));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const getQuizzes = async () => {
    try {
        const response = await axiosInstance.get(API_PATHS.ADMIN.GET_QUIZZES);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const deleteQuiz = async (id) => {
    try {
        const response = await axiosInstance.delete(API_PATHS.ADMIN.DELETE_QUIZ(id));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const createUser = async (payload) => {
    try {
        const response = await axiosInstance.post(API_PATHS.ADMIN.CREATE_USER, payload);
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const updateUserRole = async (id, role) => {
    try {
        const response = await axiosInstance.put(API_PATHS.ADMIN.UPDATE_USER_ROLE(id), { role });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const updateUserStatus = async (id, status) => {
    try {
        const response = await axiosInstance.put(API_PATHS.ADMIN.UPDATE_USER_STATUS(id), { status });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const deleteUser = async (id) => {
    try {
        const response = await axiosInstance.delete(API_PATHS.ADMIN.DELETE_USER(id));
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: "An unknown error occurred." };
    }
};

const adminService = {
    getOverview,
    getUsers,
    getUserDetails,
    sendUserFeedback,
    getDocuments,
    deleteDocument,
    getFlashcards,
    deleteFlashcard,
    getQuizzes,
    deleteQuiz,
    createUser,
    updateUserRole,
    updateUserStatus,
    deleteUser,
};

export default adminService;
