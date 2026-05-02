import axiosInstance from "../utils/axiosInstance";
import { API_PATHS } from "../utils/apiPaths";

const normalizeApiError = (error) => {
    const responseData = error?.response?.data;

    if (responseData) {
        return {
            ...responseData,
            message: responseData.message || responseData.error || "An unknown error occurred.",
        };
    }

    return { message: "An unknown error occurred." };
};

const login = async (email, password) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, {
            email,
            password,
        });
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }};
const register = async (username, email, password) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.REGISTER, {
            username,
            email,
            password,
        });
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const sendVerificationOtp = async (email) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.SEND_VERIFY_OTP, { email });
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const verifyEmail = async (email, otp) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.VERIFY_EMAIL, { email, otp });
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const getProfile = async () => {
    try {
        const response = await axiosInstance.get(API_PATHS.AUTH.GET_PROFILE);
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const updateProfile = async (userData) => {
    try {
        const config = userData instanceof FormData
            ? { headers: { 'Content-Type': 'multipart/form-data' } }
            : undefined;
        const response = await axiosInstance.put(API_PATHS.AUTH.UPDATE_PROFILE,userData,config);
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const changePassword = async (passwords) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.CHANGE_PASSWORD,passwords);
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const sendResetOtp = async (email) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.SEND_RESET_OTP, {
            email,
        });
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const resetPassword = async (email, otp, newPassword) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AUTH.RESET_PASSWORD, {
            email,
            otp,
            newPassword,
        });
        return response.data;
    }
    catch (error) {
        throw normalizeApiError(error);
    }
};

const authService = {
    login,
    register,
    sendVerificationOtp,
    verifyEmail,
    getProfile,
    updateProfile,
    changePassword,
    sendResetOtp,
    resetPassword,
};
export default authService;
