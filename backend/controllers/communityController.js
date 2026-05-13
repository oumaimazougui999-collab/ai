import CommunityDocument from '../models/CommunityDocument.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import path from 'path';
import fs from 'fs';
import { extractTextFromPDF } from '../utils/pdfParser.js';

const uploadDir = path.resolve('uploads/community');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

export const uploadCommunityDocument = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }
        const { title, description, tags, subject } = req.body;
        if (!title) {
            return res.status(400).json({ success: false, error: 'Title is required' });
        }
        let extractedText = '';
        try {
            const result = await extractTextFromPDF(req.file.path);
            extractedText = result.text;
        } catch (err) {
            console.error('PDF extraction error:', err.message);
        }
        const document = await CommunityDocument.create({
            userId: req.user._id,
            title,
            description: description || '',
            fileName: req.file.filename,
            filePath: `/uploads/community/${req.file.filename}`,
            fileSize: req.file.size,
            extractedText,
            tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
            subject: subject || '',
        });
        const populatedDoc = await CommunityDocument.findById(document._id).populate('userId', 'username profileImage');
        res.status(201).json({ success: true, data: populatedDoc });
    } catch (error) {
        next(error);
    }
};

export const getCommunityDocuments = async (req, res, next) => {
    try {
        const { subject, tag, search, sort, page = 1, limit = 20 } = req.query;
        const query = { status: 'active' };
        if (subject) query.subject = subject;
        if (tag) query.tags = tag;
        if (search) query.$text = { $search: search };
        let sortOption = { uploadDate: -1 };
        if (sort === 'popular' || sort === 'views') sortOption = { views: -1 };
        if (sort === 'likes') sortOption = { 'likes.length': -1 };
        const skip = (page - 1) * limit;
        const documents = await CommunityDocument.find(query)
            .populate('userId', 'username profileImage')
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit));
        const commentCounts = await Comment.aggregate([
            {
                $match: {
                    documentId: { $in: documents.map((document) => document._id) },
                },
            },
            {
                $group: {
                    _id: '$documentId',
                    count: { $sum: 1 },
                },
            },
        ]);
        const commentCountMap = new Map(
            commentCounts.map((entry) => [entry._id.toString(), entry.count])
        );
        const documentsWithCounts = documents.map((document) => ({
            ...document.toObject(),
            commentCount: commentCountMap.get(document._id.toString()) || 0,
        }));
        const total = await CommunityDocument.countDocuments(query);
        res.json({
            success: true,
            data: documentsWithCounts,
            pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) }
        });
    } catch (error) {
        next(error);
    }
};

export const getCommunityDocumentById = async (req, res, next) => {
    try {
        const document = await CommunityDocument.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true }
        ).populate('userId', 'username profileImage');
        if (!document || document.status !== 'active') {
            return res.status(404).json({ success: false, error: 'Document not found' });
        }
        const commentCount = await Comment.countDocuments({ documentId: document._id });
        res.json({
            success: true,
            data: {
                ...document.toObject(),
                commentCount,
            },
        });
    } catch (error) {
        next(error);
    }
};

export const updateCommunityDocument = async (req, res, next) => {
    try {
        const { title, description, tags, subject } = req.body;
        const document = await CommunityDocument.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ success: false, error: 'Document not found' });
        }
        if (document.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }
        if (title) document.title = title;
        if (description !== undefined) document.description = description;
        if (tags) document.tags = tags.split(',').map(t => t.trim()).filter(Boolean);
        if (subject !== undefined) document.subject = subject;
        await document.save();
        const updated = await CommunityDocument.findById(document._id).populate('userId', 'username profileImage');
        res.json({ success: true, data: updated });
    } catch (error) {
        next(error);
    }
};

export const deleteCommunityDocument = async (req, res, next) => {
    try {
        const document = await CommunityDocument.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ success: false, error: 'Document not found' });
        }
        if (document.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }
        const filePath = path.join('uploads/community', document.fileName);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        await Comment.deleteMany({ documentId: document._id });
        await document.deleteOne();
        res.json({ success: true, message: 'Document deleted successfully' });
    } catch (error) {
        next(error);
    }
};

export const toggleLikeDocument = async (req, res, next) => {
    try {
        const document = await CommunityDocument.findById(req.params.id);
        if (!document) {
            return res.status(404).json({ success: false, error: 'Document not found' });
        }
        const likeIndex = document.likes.indexOf(req.user._id.toString());
        if (likeIndex > -1) {
            document.likes.splice(likeIndex, 1);
        } else {
            document.likes.push(req.user.id);
        }
        await document.save();
        res.json({ success: true, data: { likesCount: document.likes.length, isLiked: likeIndex === -1 } });
    } catch (error) {
        next(error);
    }
};

export const addComment = async (req, res, next) => {
    try {
        const { content, parentComment } = req.body;
        if (!content) {
            return res.status(400).json({ success: false, error: 'Comment content is required' });
        }
        const document = await CommunityDocument.findById(req.params.id);
        if (!document || document.status !== 'active') {
            return res.status(404).json({ success: false, error: 'Document not found' });
        }
        const comment = await Comment.create({
            documentId: req.params.id,
            userId: req.user._id,
            content,
            parentComment: parentComment || null,
        });

        if (parentComment) {
            const parent = await Comment.findById(parentComment).populate('userId', 'username');
            const recipientId = parent?.userId?._id || parent?.userId;
            const isReplyingToSelf = recipientId?.toString() === req.user._id.toString();

            if (parent && recipientId && !isReplyingToSelf) {
                const actorName = req.user.username || 'Someone';
                await Notification.create({
                    recipientId,
                    actorId: req.user._id,
                    type: 'comment_reply',
                    title: 'New reply',
                    message: `${actorName} replied to your comment on "${document.title}".`,
                    link: `/community/document/${document._id}`,
                    metadata: {
                        documentId: document._id,
                        commentId: parent._id,
                        replyId: comment._id,
                    },
                });
            }
        }

        const populatedComment = await Comment.findById(comment._id).populate('userId', 'username profileImage');
        res.status(201).json({ success: true, data: populatedComment });
    } catch (error) {
        next(error);
    }
};

export const getComments = async (req, res, next) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        const skip = (page - 1) * limit;
        const comments = await Comment.find({
            documentId: req.params.id,
            parentComment: null,
        })
            .populate('userId', 'username profileImage')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));
        const replies = await Comment.find({
            documentId: req.params.id,
            parentComment: { $in: comments.map(c => c._id) },
        }).populate('userId', 'username profileImage');
        const commentsWithReplies = comments.map(comment => ({
            ...comment.toObject(),
            replies: replies.filter(r => r.parentComment?.toString() === comment._id.toString()),
        }));
        res.json({ success: true, data: commentsWithReplies });
    } catch (error) {
        next(error);
    }
};

export const likeComment = async (req, res, next) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        if (!comment) {
            return res.status(404).json({ success: false, error: 'Comment not found' });
        }
        const likeIndex = comment.likes.indexOf(req.user._id.toString());
        if (likeIndex > -1) {
            comment.likes.splice(likeIndex, 1);
        } else {
            comment.likes.push(req.user._id.toString());
        }
        await comment.save();
        res.json({ success: true, data: { likesCount: comment.likes.length, isLiked: likeIndex === -1 } });
    } catch (error) {
        next(error);
    }
};

export const getSubjects = async (req, res, next) => {
    try {
        const subjects = await CommunityDocument.distinct('subject', { status: 'active', subject: { $ne: '' } });
        res.json({ success: true, data: subjects.sort() });
    } catch (error) {
        next(error);
    }
};

export const getTags = async (req, res, next) => {
    try {
        const result = await CommunityDocument.aggregate([
            { $match: { status: 'active' } },
            { $unwind: '$tags' },
            { $group: { _id: '$tags', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 50 },
        ]);
        res.json({ success: true, data: result.map(r => ({ tag: r._id, count: r.count })) });
    } catch (error) {
        next(error);
    }
};

export const deleteComment = async (req, res, next) => {
    try {
        const comment = await Comment.findById(req.params.commentId);
        if (!comment) {
            return res.status(404).json({ success: false, error: 'Comment not found' });
        }
        if (comment.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized' });
        }
        await Comment.deleteMany({ parentComment: comment._id });
        await comment.deleteOne();
        res.json({ success: true, message: 'Comment deleted successfully' });
    } catch (error) {
        next(error);
    }
};
