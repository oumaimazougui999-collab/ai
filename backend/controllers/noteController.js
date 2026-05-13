import Note from '../models/Note.js';
import Document from '../models/Document.js';
import * as geminiService from '../utils/geminiService.js';
import { findRelevantChunks } from '../utils/textChunker.js';

// @desc    Get all notes for user
// @route   GET /api/notes
// @access  Private
export const getAllNotes = async (req, res, next) => {
    try {
        const { category, tag, search } = req.query;
        const query = { userId: req.user._id };

        if (category && category !== 'All') {
            query.category = category;
        }

        if (tag) {
            query.tags = tag;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } },
            ];
        }

        const notes = await Note.find(query)
            .populate('documentId', 'title fileName')
            .sort({ isPinned: -1, createdAt: -1 });

        const categories = await Note.distinct('category', { userId: req.user._id });
        const allTags = await Note.aggregate([
            { $match: { userId: req.user._id } },
            { $unwind: '$tags' },
            { $group: { _id: '$tags', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);

        res.status(200).json({
            success: true,
            count: notes.length,
            data: notes,
            categories: ['All', ...categories],
            tags: allTags.map(t => ({ label: t._id, count: t.count })),
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
export const getNote = async (req, res, next) => {
    try {
        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user._id,
        }).populate('documentId', 'title fileName');

        if (!note) {
            return res.status(404).json({
                success: false,
                error: 'Note not found',
                statusCode: 404,
            });
        }

        res.status(200).json({
            success: true,
            data: note,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create note
// @route   POST /api/notes
// @access  Private
export const createNote = async (req, res, next) => {
    try {
        const { title, content, category, tags, documentId, color } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a title',
                statusCode: 400,
            });
        }

        const noteData = {
            userId: req.user._id,
            title,
            content: content || '',
            category: category || 'General',
            tags: tags || [],
            color: color || 'default',
        };

        if (documentId) {
            const document = await Document.findOne({
                _id: documentId,
                userId: req.user._id,
            });
            if (!document) {
                return res.status(404).json({
                    success: false,
                    error: 'Linked document not found',
                    statusCode: 404,
                });
            }
            noteData.documentId = documentId;
        }

        const note = await Note.create(noteData);

        const populatedNote = await Note.findById(note._id)
            .populate('documentId', 'title fileName');

        res.status(201).json({
            success: true,
            data: populatedNote,
            message: 'Note created successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
export const updateNote = async (req, res, next) => {
    try {
        const { title, content, category, tags, documentId, color, isPinned } = req.body;

        let note = await Note.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!note) {
            return res.status(404).json({
                success: false,
                error: 'Note not found',
                statusCode: 404,
            });
        }

        if (title !== undefined) note.title = title;
        if (content !== undefined) note.content = content;
        if (category !== undefined) note.category = category;
        if (tags !== undefined) note.tags = tags;
        if (color !== undefined) note.color = color;
        if (isPinned !== undefined) note.isPinned = isPinned;

        if (documentId !== undefined) {
            if (documentId) {
                const document = await Document.findOne({
                    _id: documentId,
                    userId: req.user._id,
                });
                if (!document) {
                    return res.status(404).json({
                        success: false,
                        error: 'Linked document not found',
                        statusCode: 404,
                    });
                }
            }
            note.documentId = documentId || null;
        }

        await note.save();

        const updatedNote = await Note.findById(note._id)
            .populate('documentId', 'title fileName');

        res.status(200).json({
            success: true,
            data: updatedNote,
            message: 'Note updated successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = async (req, res, next) => {
    try {
        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!note) {
            return res.status(404).json({
                success: false,
                error: 'Note not found',
                statusCode: 404,
            });
        }

        await note.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Note deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Toggle pin on note
// @route   PUT /api/notes/:id/pin
// @access  Private
export const togglePinNote = async (req, res, next) => {
    try {
        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });

        if (!note) {
            return res.status(404).json({
                success: false,
                error: 'Note not found',
                statusCode: 404,
            });
        }

        note.isPinned = !note.isPinned;
        await note.save();

        res.status(200).json({
            success: true,
            data: note,
            message: `Note ${note.isPinned ? 'pinned' : 'unpinned'}`,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Generate notes from document using AI
// @route   POST /api/notes/generate
// @access  Private
export const generateNotes = async (req, res, next) => {
    try {
        const { documentId, category, tags, topic } = req.body;

        if (!documentId) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a document ID',
                statusCode: 400,
            });
        }

        const document = await Document.findOne({
            _id: documentId,
            userId: req.user._id,
            status: 'ready',
        });

        if (!document) {
            return res.status(404).json({
                success: false,
                error: 'Document not found or not ready',
                statusCode: 404,
            });
        }

        let text = document.extractedText;
        if (!text?.trim() && document.chunks?.length) {
            text = document.chunks.map(c => c.content).join('\n\n');
        }

        if (!text?.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Document text is not available yet',
                statusCode: 400,
            });
        }

        const prompt = topic
            ? `Extract key study notes about "${topic}" from the following document.
Return 3-5 focused notes with clear titles and detailed content.
Each note should cover a specific concept or section.
Format each note as:
TITLE: [Clear, specific title]
CONTENT: [Detailed explanation with key points, examples, and context]
---

Document:
${text.substring(0, 15000)}`
            : `Extract the most important study notes from the following document.
Return 3-5 comprehensive notes covering different key topics.
Each note should have a clear title and detailed content explaining concepts.
Format each note as:
TITLE: [Clear, specific title]
CONTENT: [Detailed explanation with key points, examples, and context]
---

Document:
${text.substring(0, 15000)}`;

        const response = await geminiService.generateNotes(prompt);

        const createdNotes = [];
        for (const noteData of response) {
            const note = await Note.create({
                userId: req.user._id,
                title: noteData.title,
                content: noteData.content,
                category: category || document.title.split(/[\s_\-]+/).slice(0, 2).join(' ') || 'General',
                tags: tags || [],
                documentId: document._id,
            });

            const populated = await Note.findById(note._id)
                .populate('documentId', 'title fileName');
            createdNotes.push(populated);
        }

        res.status(201).json({
            success: true,
            data: createdNotes,
            message: 'Notes generated successfully',
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get note stats for user
// @route   GET /api/notes/stats
// @access  Private
export const getNoteStats = async (req, res, next) => {
    try {
        const totalNotes = await Note.countDocuments({ userId: req.user._id });
        const pinnedNotes = await Note.countDocuments({ userId: req.user._id, isPinned: true });
        const categoryStats = await Note.aggregate([
            { $match: { userId: req.user._id } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalNotes,
                pinnedNotes,
                categories: categoryStats,
            },
        });
    } catch (error) {
        next(error);
    }
};
