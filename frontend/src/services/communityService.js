import axios from 'axios';

const API_URL = 'http://localhost:8000/api/community';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const getCommunityDocuments = async (params = {}) => {
    const response = await axios.get(`${API_URL}/documents`, { params });
    return response.data;
};

export const getCommunityDocumentById = async (id) => {
    const response = await axios.get(`${API_URL}/documents/${id}`);
    return response.data;
};

export const uploadCommunityDocument = async (formData) => {
    const response = await axios.post(`${API_URL}/documents`, formData, {
        headers: { ...getAuthHeaders(), 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

export const updateCommunityDocument = async (id, data) => {
    const response = await axios.put(`${API_URL}/documents/${id}`, data, {
        headers: getAuthHeaders(),
    });
    return response.data;
};

export const deleteCommunityDocument = async (id) => {
    const response = await axios.delete(`${API_URL}/documents/${id}`, {
        headers: getAuthHeaders(),
    });
    return response.data;
};

export const toggleLikeDocument = async (id) => {
    const response = await axios.post(`${API_URL}/documents/${id}/like`, {}, {
        headers: getAuthHeaders(),
    });
    return response.data;
};

export const getComments = async (documentId, params = {}) => {
    const response = await axios.get(`${API_URL}/documents/${documentId}/comments`, { params });
    return response.data;
};

export const addComment = async (documentId, data) => {
    const response = await axios.post(`${API_URL}/documents/${documentId}/comments`, data, {
        headers: getAuthHeaders(),
    });
    return response.data;
};

export const likeComment = async (commentId) => {
    const response = await axios.post(`${API_URL}/comments/${commentId}/like`, {}, {
        headers: getAuthHeaders(),
    });
    return response.data;
};

export const deleteComment = async (commentId) => {
    const response = await axios.delete(`${API_URL}/comments/${commentId}`, {
        headers: getAuthHeaders(),
    });
    return response.data;
};

export const getSubjects = async () => {
    const response = await axios.get(`${API_URL}/subjects`);
    return response.data;
};

export const getTags = async () => {
    const response = await axios.get(`${API_URL}/tags`);
    return response.data;
};
