import axiosInstance from '../utils/axiosInstance';
import { API_PATHS } from '../utils/apiPaths';

const getNotifications = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.NOTIFICATIONS.GET_ALL);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch notifications' };
  }
};

const markRead = async (id) => {
  try {
    const response = await axiosInstance.put(API_PATHS.NOTIFICATIONS.MARK_READ(id));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to mark notification as read' };
  }
};

const markAllRead = async () => {
  try {
    const response = await axiosInstance.put(API_PATHS.NOTIFICATIONS.MARK_ALL_READ);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to mark notifications as read' };
  }
};

const notificationService = {
  getNotifications,
  markRead,
  markAllRead,
};

export default notificationService;
