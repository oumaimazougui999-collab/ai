import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: [true, 'Please provide a title for the note'],
        trim: true,
    },
    content: {
        type: String,
        default: '',
    },
    category: {
        type: String,
        trim: true,
        default: 'General',
    },
    tags: [{
        type: String,
        trim: true,
    }],
    documentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
        default: null,
    },
    isPinned: {
        type: Boolean,
        default: false,
    },
    color: {
        type: String,
        enum: ['default', 'blue', 'green', 'yellow', 'purple', 'red', 'orange'],
        default: 'default',
    },
}, { timestamps: true });

noteSchema.index({ userId: 1, createdAt: -1 });
noteSchema.index({ userId: 1, category: 1 });
noteSchema.index({ userId: 1, 'tags': 1 });

const Note = mongoose.model('Note', noteSchema);
export default Note;
