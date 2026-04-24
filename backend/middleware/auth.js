import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const protect = async (req,res,next) => {
    let token = req.cookies?.token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({
            success: false,
            error: "Not authorized, no token",
            statusCode: 401,
        });
    }

    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
            
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: "User not found",
                statusCode: 401,
            });
        }

        if (req.user.status === 'suspended') {
            return res.status(403).json({
                success: false,
                error: "Account suspended",
                statusCode: 403,
            });
        }

        if (req.user.status === 'banned') {
            return res.status(403).json({
                success: false,
                error: "Account banned",
                statusCode: 403,
            });
        }
        next();
    }
    catch (error) {
        console.error('Auth middleware error:', error);
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                error: "Token expired",
                statusCode: 401,
            });
        }
        return res.status(401).json({
            success: false,
            error: "Not authorized, token failed",
            statusCode: 401,
        });
    }
};

export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                error: "Access denied",
                statusCode: 403,
            });
        }

        next();
    };
};

export default protect;
