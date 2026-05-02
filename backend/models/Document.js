
import mongoose from 'mongoose';
const documentSchema = new mongoose.Schema({
    userId: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: [true,'Please provide a title for the document'],
        trim: true,
    },
    fileName : {
        type: String,
        required: true},
    filePath: {
        type: String,
        required: true},
    previewFilePath: {
        type: String,
        default: '',
    },
    fileSize: {
        type: Number,
        required: true},
    extractedText: {
        type: String,
        default:'',
    },
    chunks: [{
       content: {
        type: String,
        required: true,
       },
    pageNumber: {
        type: Number,
        default: 0,
    },
    chunkIndex: {
        type: Number,
        required: true,
    },
}],
uploadDate: {
    type: Date,
    default: Date.now,
},
lastaccessed: {
    type: Date,
    default: Date.now,
},
status: {
    type: String,
    enum: ['processing', 'ready', 'failed'],
    default: 'processing',
},
errorMessage: {
    type: String,
    default: '',
}}
,{ timestamps:true} );
documentSchema.index({userId:1,uploadDate:-1});
const Document = mongoose.model('Document',documentSchema);
export default Document;
