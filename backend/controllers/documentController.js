import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import Quiz from '../models/Quiz.js';
import { extractTextFromDocument } from '../utils/documentParser.js';
import { chunkText } from '../utils/textChunker.js';
import { createPdfPreviewFromText } from '../utils/pdfPreview.js';
import fs from 'fs/promises';
import path from 'path';
import mongoose from 'mongoose';

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const resolveUploadLocalFilePath = (fileUrl, directoryName = 'documents') => {
    try {
        const urlPath = new URL(fileUrl).pathname;
        const fileName = path.basename(urlPath);
        return path.resolve(__dirname, `../uploads/${directoryName}`, fileName);
    } catch {
        const fileName = path.basename(fileUrl);
        return path.resolve(__dirname, `../uploads/${directoryName}`, fileName);
    }
};

const buildPreviewFileInfo = (documentId) => {
    const previewFileName = `${documentId}-preview.pdf`;
    const previewLocalPath = path.resolve(__dirname, '../uploads/previews', previewFileName);
    const baseUrl = `http://localhost:${process.env.PORT || 8000}`;
    const previewFileUrl = `${baseUrl}/uploads/previews/${previewFileName}`;

    return {
        previewLocalPath,
        previewFileUrl,
    };
};

const ensureDocumentPreview = async (document) => {
    if (!document || document.previewFilePath || !document.extractedText) {
        return document?.previewFilePath || '';
    }

    const { previewLocalPath, previewFileUrl } = buildPreviewFileInfo(document._id);
    await createPdfPreviewFromText({
        text: document.extractedText,
        title: document.title || path.basename(document.fileName || 'document', path.extname(document.fileName || '')),
        outputPath: previewLocalPath,
    });

    document.previewFilePath = previewFileUrl;
    await document.save();
    return previewFileUrl;
};

const processDocument = async (documentId, filePath, mimeType, originalName) => {
    try {
        console.log(`[Processing] Starting document ${documentId}...`);

        const { text } = await extractTextFromDocument(filePath, {
            mimeType,
            originalName,
        });

        const { previewLocalPath, previewFileUrl } = buildPreviewFileInfo(documentId);
        await createPdfPreviewFromText({
            text,
            title: path.basename(originalName, path.extname(originalName)),
            outputPath: previewLocalPath,
        });

        console.log(`[Processing] Extracted ${text.length} characters from document ${documentId}`);

        const chunks = chunkText(text, 500, 50);

        console.log(`[Processing] Created ${chunks.length} chunks for document ${documentId}`);

        await Document.findByIdAndUpdate(documentId, {
            extractedText: text,
            chunks,
            previewFilePath: previewFileUrl,
            status: 'ready',
            errorMessage: '',
        });

        console.log(`[Processing] Document ${documentId} marked as ready`);
    } catch (error) {
        console.error(`[Processing] Error processing document ${documentId}:`, error.message);

        await Document.findByIdAndUpdate(documentId, {
            status: 'failed',
            errorMessage: error.message,
        }).catch((updateErr) => {
            console.error(`[Processing] Failed to update document ${documentId} status to failed:`, updateErr.message);
        });
    }
};

// @desc    Upload document
// @route   POST /api/documents/upload
// @access  Private
export const uploadDocument = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'Please upload a supported document file',
                statusCode: 400,
            });
        }

        const { title } = req.body;
        if (!title) {
            await fs.unlink(req.file.path);
            return res.status(400).json({
                success: false,
                error: 'Please provide a title for the document',
                statusCode: 400,
            });
        }

        const baseUrl = `http://localhost:${process.env.PORT || 8000}`;
        const fileUrl = `${baseUrl}/uploads/documents/${req.file.filename}`;

        const document = await Document.create({
            userId: req.user._id,
            title,
            fileName: req.file.originalname,
            filePath: fileUrl,
            fileSize: req.file.size,
            status: 'processing',
            errorMessage: '',
        });

        processDocument(document._id, req.file.path, req.file.mimetype, req.file.originalname).catch((err) => {
            console.error('[Processing] Unhandled error:', err);
        });

        res.status(201).json({
            success: true,
            data: document,
            message: 'Document uploaded successfully and is being processed',
        });
    } catch (error) {
        if (req.file) {
            await fs.unlink(req.file.path).catch(() => {});
        }
        next(error);
    }
};

// @desc    Get all user documents
// @route   GET /api/documents
// @access  Private
export const getDocuments = async (req, res, next) => {
    try {
        const userId = req.user._id.toString();

        const documents = await Document.aggregate([
            {
                $match: { userId: new mongoose.Types.ObjectId(userId) },
            },
            {
                $lookup: {
                    from: 'flashcards',
                    localField: '_id',
                    foreignField: 'documentId',
                    as: 'flashcardSets',
                },
            },
            {
                $lookup: {
                    from: 'quizzes',
                    localField: '_id',
                    foreignField: 'documentId',
                    as: 'quizzes',
                },
            },
            {
                $addFields: {
                    flashcardCount: { $size: '$flashcardSets' },
                    quizCount: { $size: '$quizzes' },
                },
            },
            {
                $project: {
                    extractedText: 0,
                    chunks: 0,
                    flashcardSets: 0,
                    quizzes: 0,
                },
            },
            {
                $sort: { uploadDate: -1 },
            },
        ]);

        res.status(200).json({
            success: true,
            count: documents.length,
            data: documents,
        });
    } catch (error) {
        console.error('[Documents] Error fetching documents:', error.message);
        next(error);
    }
};

// @desc    Get single document
// @route   GET /api/documents/:id
// @access  Private
export const getDocument = async (req, res, next) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found',
                statusCode: 404,
            });
        }

        const flashcardCount = await Flashcard.countDocuments({
            documentId: document._id,
            userId: req.user._id,
        });
        const quizCount = await Quiz.countDocuments({
            documentId: document._id,
            userId: req.user._id,
        });

        document.lastaccessed = Date.now();
        await ensureDocumentPreview(document);
        await document.save();

        const documentData = document.toObject();
        documentData.flashcardCount = flashcardCount;
        documentData.quizCount = quizCount;

        res.status(200).json({
            success: true,
            data: documentData,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private
export const deleteDocument = async (req, res, next) => {
    try {
        const document = await Document.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found',
                statusCode: 404,
            });
        }

        const localFilePath = resolveUploadLocalFilePath(document.filePath, 'documents');
        await fs.unlink(localFilePath).catch(() => {});
        if (document.previewFilePath) {
            const previewLocalPath = resolveUploadLocalFilePath(document.previewFilePath, 'previews');
            await fs.unlink(previewLocalPath).catch(() => {});
        }

        await Promise.all([
            Flashcard.deleteMany({ documentId: document._id }),
            Quiz.deleteMany({ documentId: document._id }),
            document.deleteOne(),
        ]);

        res.status(200).json({
            success: true,
            message: 'Document deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
