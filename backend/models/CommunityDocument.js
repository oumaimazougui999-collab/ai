import mongoose from 'mongoose';

const communityDocumentSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: [true, 'Please provide a title for the document'],
        trim: true,
    },
    description: {
        type: String,
        default: '',
        trim: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    filePath: {
        type: String,
        required: true,
    },
    fileSize: {
        type: Number,
        required: true,
    },
    extractedText: {
        type: String,
        default: '',
    },
    tags: [{
        type: String,
        trim: true,
    }],
    subject: {
        type: String,
        default: '',
        trim: true,
    },
    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],
    views: {
        type: Number,
        default: 0,
    },
    status: {
        type: String,
        enum: ['active', 'archived', 'reported'],
        default: 'active',
    },
    uploadDate: {
        type: Date,
        default: Date.now,
    },
}, { timestamps: true });

communityDocumentSchema.index({ subject: 1, uploadDate: -1 });
communityDocumentSchema.index({ tags: 1 });
communityDocumentSchema.index({ title: 'text', description: 'text' });

const CommunityDocument = mongoose.model('CommunityDocument', communityDocumentSchema);
export default CommunityDocument;
