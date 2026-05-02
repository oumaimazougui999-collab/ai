import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';
const getDashboardData = async ()=>
{ try {
    const response= await axiosInstance.get(API_PATHS.PROGRESS.GET_DASHBOARD);
    return response.data;

}catch(error) {
    throw error.response?.data || {message:'Failed to fetch dashboard data'};
}
};
const getDocumentLearningProgress = async (documentId) => {
    try {
        const response = await axiosInstance.get(API_PATHS.PROGRESS.GET_DOCUMENT_LEARNING(documentId));
        return response.data?.data;
    } catch (error) {
        throw error.response?.data || { message: 'Failed to fetch document learning progress' };
    }
};

const completeFlashcardsLevel = async (documentId, level, passed) => {
    try {
        const response = await axiosInstance.post(
            API_PATHS.PROGRESS.COMPLETE_FLASHCARDS_LEVEL(documentId),
            { level, passed }
        );
        return response.data?.data;
    } catch (error) {
        throw error.response?.data || { message: 'Failed to update flashcard level progress' };
    }
};
const progressService={
    getDashboardData,
    getDocumentLearningProgress,
    completeFlashcardsLevel,
};

export default progressService;
