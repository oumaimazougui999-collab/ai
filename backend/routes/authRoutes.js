import express from 'express';
import {body} from 'express-validator';
import {
    register,
    login,
    logout,
    getProfile,
    updateProfile,
    changePassword,
    sendVerifyOtp,
    verifyEmail,
    isAuthentificated,
    sendResetOtp,
    resetPassword,
}from '../controllers/authController.js';
import auth from '../middleware/auth.js'
import protect from '../middleware/auth.js';
import profileUpload from '../config/profileMulter.js';
const router = express.Router();
const registerValidation = [
    body('username')
        .trim()
        .isLength({min:3})
        .withMessage('Username must be at least 3 characters long'),
    body('email')
        .isEmail()  
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({min:6})
        .withMessage('Password must be at least 6 characters long'),
];  
const loginValidation = [
    body('email')
        .isEmail() 
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
];
router.post('/register',registerValidation,register);
router.post('/login',loginValidation,login);
router.post('/logout',logout);
router.post('/send-verify-otp',auth,sendVerifyOtp);
router.post('/verify-account',auth,verifyEmail);
router.post('/is-auth',auth,isAuthentificated);
router.post('/send-reset-otp',sendResetOtp);
router.post('/reset-password',resetPassword);
router.get('/profile',protect,getProfile);
router.put('/profile',protect,profileUpload.single('profileImage'),updateProfile);
router.post('/change-password',protect,changePassword);
export default router;
