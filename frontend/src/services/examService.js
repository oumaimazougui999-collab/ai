import axios from 'axios';
import { BASE_URL, API_PATHS } from '../utils/apiPaths';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        }
    };
};

export const examService = {
    getExams: async () => {
        try {
            const response = await axios.get(
                `${BASE_URL}${API_PATHS.EXAMS.GET_EXAMS}`,
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Error fetching exams:', error);
            throw error;
        }
    },

    addExam: async (examData) => {
        try {
            const response = await axios.post(
                `${BASE_URL}${API_PATHS.EXAMS.ADD_EXAM}`,
                examData,
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Error adding exam:', error);
            throw error;
        }
    },

    deleteExam: async (examId) => {
        try {
            const response = await axios.delete(
                `${BASE_URL}${API_PATHS.EXAMS.DELETE_EXAM(examId)}`,
                getAuthHeaders()
            );
            return response.data;
        } catch (error) {
            console.error('Error deleting exam:', error);
            throw error;
        }
    }
};
