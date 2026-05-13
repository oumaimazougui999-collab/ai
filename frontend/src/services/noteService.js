import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';

const getAllNotes = async (params = {}) => {
  try {
    const response = await axiosInstance.get(API_PATHS.NOTES.GET_ALL_NOTES, { params });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch notes' };
  }
};

const getNoteStats = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.NOTES.GET_NOTE_STATS);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch note stats' };
  }
};

const getNote = async (id) => {
  try {
    const response = await axiosInstance.get(API_PATHS.NOTES.GET_NOTE(id));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch note' };
  }
};

const createNote = async (noteData) => {
  try {
    const response = await axiosInstance.post(API_PATHS.NOTES.CREATE_NOTE, noteData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create note' };
  }
};

const updateNote = async (id, noteData) => {
  try {
    const response = await axiosInstance.put(API_PATHS.NOTES.UPDATE_NOTE(id), noteData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to update note' };
  }
};

const deleteNote = async (id) => {
  try {
    const response = await axiosInstance.delete(API_PATHS.NOTES.DELETE_NOTE(id));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to delete note' };
  }
};

const togglePin = async (id) => {
  try {
    const response = await axiosInstance.put(API_PATHS.NOTES.TOGGLE_PIN(id));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to toggle pin' };
  }
};

const generateNotes = async (generateData) => {
  try {
    const response = await axiosInstance.post(API_PATHS.NOTES.GENERATE_NOTES, generateData);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to generate notes' };
  }
};

const noteService = {
  getAllNotes,
  getNoteStats,
  getNote,
  createNote,
  updateNote,
  deleteNote,
  togglePin,
  generateNotes,
};

export default noteService;
