import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import transporter from '../config/nodemailer.js';
import bcrypt from 'bcryptjs';
import { getResetPasswordEmailTemplate, getVerificationEmailTemplate } from '../utils/emailTemplates.js';
//import { use } from 'react';
const generateToken = (id) => {
    return jwt.sign({id},process.env.JWT_SECRET,{
        expiresIn: process.env.JWT_EXPIRE || '7d',
    });
};
export const register = async (req,res,next) => {
    try {
        const {username,email,password} = req.body;
        const [existingEmailUser, existingUsernameUser, usersCount] = await Promise.all([
            User.findOne({ email }),
            User.findOne({ username }),
            User.countDocuments(),
        ]);

        if(existingEmailUser || existingUsernameUser){
            return res.status(400).json({
                success: false,
                error:
                existingEmailUser
                ? "Email already in use"
                : "Username already taken",
                statusCode: 400,
            });
        }
            ;
        const role = usersCount === 0 ? 'admin' : 'student';
        const user = await User.create({
            username,
            email,
            password,
            role,
            status: 'active',
            isAccountVerified: role === 'admin',
        });

        let token = null;

        if (role === 'admin') {
            token = generateToken(user._id);
            res.cookie("token", token, { 
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none":"strict",
            maxAge: 7 * 24 * 60 * 60 * 1000 });
        }

        res.status(201).json({
            success: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                role: user.role,
                status: user.status || 'active',
                isAccountVerified: user.isAccountVerified,
                createdAt: user.createdAt,
            },
            token,
            requiresEmailVerification: role !== 'admin',
            message: role === 'admin'
                ? "Admin registered successfully."
                : "User registered successfully. Sign in to receive your verification code.",
        });
        }catch (error) {
        next(error);
    }
};
export const login = async (req,res,next) => {
    try {
        const {email,password} = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: "Please provide email and password",
                statusCode: 400,
            });
        }
    
    const user = await User.findOne({email}).select("+password");
    if (!user) {
        return res.status(401).json({
            success: false,
            error: "Invalid credentials",
            statusCode: 401,    
        });
    }
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
        return res.status(401).json({
            success: false,
            error: "Invalid credentials",
            statusCode: 401,
        });
    }
    
    

    if (user.status === 'suspended') {
        return res.status(403).json({
            success: false,
            error: "Your account has been suspended",
            statusCode: 403,
        });
    }

    if (user.status === 'banned') {
        return res.status(403).json({
            success: false,
            error: "Your account has been banned",
            statusCode: 403,
        });
    }
    const canSkipEmailCode =
        user.role !== 'admin' && user.skipEmailCodeUntil > Date.now();

    if (user.role !== 'admin' && !canSkipEmailCode) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 10 * 60 * 1000;
        await user.save();

        const verificationEmail = getVerificationEmailTemplate(otp);
        await transporter.sendMail({
            from: `"AI Assistant" <${process.env.SENDER_EMAIL}>`,
            to: user.email,
            subject: verificationEmail.subject,
            text: verificationEmail.text,
            html: verificationEmail.html,
        });

        return res.status(200).json({
            success: true,
            requiresEmailVerification: true,
            email: user.email,
            message: "Verification code sent to your email. Enter it to complete sign in.",
        });
    }

    if (canSkipEmailCode) {
        user.skipEmailCodeUntil = 0;
        await user.save();
    }

    const token = generateToken(user._id);

    res.cookie("token", token, { 
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none":"strict",
    maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(200).json({
        success: true,  
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            profileImage: user.profileImage,
            role: user.role,
            status: user.status || 'active',
            isAccountVerified: user.isAccountVerified,
        },
        token,
        message: "Login successful.",
    });
    } catch (error) {
        next(error);
    }


};
export const logout = async (req, res,next) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });

  } catch (error) {
    next(error);
}
};
export const getProfile = async (req,res,next) => {
    try {
        const user =await User.findById(req.user.id);
        res.status(200).json({
            success: true,
            data: {
                id: user._id,
                username: user.username,
                email: user.email,
                profileImage: user.profileImage,
                role: user.role,
                status: user.status || 'active',
                isAccountVerified: user.isAccountVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            },
        });
    } catch (error) {
        next(error);    
    }

} ;
export const updateProfile = async (req,res,next) => {

try {
    const {username,email,profileImage} = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            error: "User not found",
            statusCode: 404,
        });
    }

    if (username && username !== user.username) {
        const existingUsernameUser = await User.findOne({ username });
        if (existingUsernameUser && existingUsernameUser._id.toString() !== user._id.toString()) {
            return res.status(400).json({
                success: false,
                error: "Username already taken",
                statusCode: 400,
            });
        }
        user.username = username;
    }

    if (email && email !== user.email) {
        const existingEmailUser = await User.findOne({ email });
        if (existingEmailUser && existingEmailUser._id.toString() !== user._id.toString()) {
            return res.status(400).json({
                success: false,
                error: "Email already in use",
                statusCode: 400,
            });
        }
        user.email = email;
    }

    if (req.file) {
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        user.profileImage = `${baseUrl}/uploads/profiles/${req.file.filename}`;
    } else if (profileImage) {
        user.profileImage = profileImage;
    }

    await user.save();
    res.status(200).json({
        success: true,
        data: {
            id: user._id,
            username: user.username,
            email: user.email,
            profileImage: user.profileImage,
            role: user.role,
            status: user.status || 'active',
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        },
        message: "Profile updated successfully",
    });
} catch (error) {
    next(error);    
}
};
export const changePassword = async (req,res,next) => {
try {    const {currentPassword,newPassword} = req.body;
    if (!currentPassword || !newPassword) {
        return res.status(400).json({
            success: false,
            error: "Please provide current and new password",
            statusCode: 400,
        });
    }
    const user = await User.findById(req.user.id).select("+password");
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
        return res.status(401).json({
            success: false,
            error: "Current password is incorrect",
            statusCode: 401,
        });
    }
    

    user.password = newPassword;
    await user.save();
    res.status(200).json({
        success: true,
        message: "Password changed successfully",
    });
} catch (error) {
    next(error);        
}};
export const sendVerifyOtp = async (req,res)=>{
    try{
        const normalizedEmail = req.body?.email?.trim().toLowerCase();

        if (!normalizedEmail) {
            return res.status(400).json({
                success: false,
                message: 'Email is required',
            });
        }

        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({
                success: false,
                error: "User not found",
            });
        }

        if (user.role === 'admin') {
            return res.status(400).json({
                success: false,
                message: 'This account does not require email code sign-in',
            });
        }

        if (user.status === 'suspended') {
            return res.status(403).json({
                success: false,
                message: 'Your account has been suspended',
            });
        }

        if (user.status === 'banned') {
            return res.status(403).json({
                success: false,
                message: 'Your account has been banned',
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 10 * 60 * 1000; 
        await user.save();
        const verificationEmail = getVerificationEmailTemplate(otp);
        const mailOptions = {
        from: `"AI Assistant" <${process.env.SENDER_EMAIL}>`,
        to: user.email,
        subject: verificationEmail.subject,
        text: verificationEmail.text,
        html: verificationEmail.html,
    };
        await transporter.sendMail(mailOptions); 
         res.status(200).json({
        success: true,
        message: "Verification code sent to your email",
    });
}
    catch (error){
        console.error("Failed to send verification OTP:", error);
        res.status(500).json({success:false,message:error.message});
    }
};
export const verifyEmail = async(req,res)=>{
    try{
    const normalizedEmail = req.body?.email?.trim().toLowerCase();
    const {otp}= req.body;
    if(!normalizedEmail || !otp){
        return res.status(400).json({ success:false,message:'Email and OTP are required'});
    }
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User not found",
      });
    }
    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        error: "This account does not require email code sign-in",
      });
    }
    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        error: "Your account has been suspended",
      });
    }
    if (user.status === 'banned') {
      return res.status(403).json({
        success: false,
        error: "Your account has been banned",
      });
    }
    if (user.verifyOtp ===''||user.verifyOtp !==otp) {
      return res.status(400).json({
        success: false,
        error: "Invalid OTP",
      });
    }
    if (user.verifyOtpExpireAt < Date.now()) {
      return res.status(400).json({
        success: false,
        error: "OTP expired",
      });
    }
    user.isAccountVerified = true;
    user.verifyOtp = "";
    user.verifyOtpExpireAt = 0;
    user.skipEmailCodeUntil = 0;
    await user.save();

    const token = generateToken(user._id);

    res.cookie("token", token, { 
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none":"strict",
    maxAge: 7 * 24 * 60 * 60 * 1000 });

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
        status: user.status || 'active',
        isAccountVerified: user.isAccountVerified,
      },
      token,
      message: "Login successful.",
    });
    }
    catch(error){
        console.error("Failed to verify email:", error);
        res.status(500).json({success:false,message:error.message});
    }
};
export const isAuthentificated = async (req,res)=>{
    try{
    return res.json({ success:true});
    }
    catch(error){
        res.json({success: false,message: error.message})
    }
}
export const sendResetOtp = async(req,res)=>{
    const{email}=req.body;
    if(!email){
        return res.status(400).json({success:false,message:'Email is required'});
    }
    try{
      const user = await User.findOne({email}); 
      if(!user) {
        return res.status(404).json({ success:false,message: 'User not found'});
      }
       const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetOtp = otp;
        user.resetOtpExpiredAt = Date.now() + 15 * 60 * 1000; 
        await user.save();
        const resetEmail = getResetPasswordEmailTemplate(otp);
        const mailOptions = {
        from: `"AI Assistant" <${process.env.SENDER_EMAIL}>`,
        to: user.email,
        subject: resetEmail.subject,
        text: resetEmail.text,
        html: resetEmail.html,
    };
        await transporter.sendMail(mailOptions); 
         res.status(200).json({
        success: true,
        message: "OTP sent to your email",
    });


    }
    catch(error)
    {
        console.error("Failed to send reset OTP:", error);
        return res.status(500).json({ success:false,message: error.message});
    }
}
export const resetPassword = async(req,res)=>{
    const {email,otp,newPassword}=req.body;
    if(!email||!otp||!newPassword){
        return res.status(400).json({ success:false,message:'Email, OTP, and new password are required'});
    }
    try{
        const user = await User.findOne({email})
        if(!user){
            return res.status(404).json({ success: false,message: 'User not found'});
        }
        if(user.resetOtp ===""|| user.resetOtp !== otp){
            return res.status(400).json({ success: false,message: 'Invalid OTP'});
        }
        if(user.resetOtpExpiredAt < Date.now()){
            return res.status(400).json({ success: false,message:'OTP expired'});
        }
        user.password = newPassword;
        user.isAccountVerified = true;
        user.skipEmailCodeUntil = Date.now() + 15 * 60 * 1000;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;
        user.resetOtp = '';
        user.resetOtpExpiredAt = 0;
        await user.save();
        return res.status(200).json({
            success: true,
            message: "Password reset successful. You can sign in without an email code this time.",
        });

    }
    catch(error){
        console.error("Failed to reset password:", error);
        return res.status(500).json({success: false,message:error.message});
    }
}
