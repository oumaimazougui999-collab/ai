import mongoose from 'mongoose';

const examSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    subject: {
        type: String,
        required: [true, 'Please provide an exam subject'],
        trim: true,
    },
    date: {
        type: String, // Stored as YYYY-MM-DD
        required: [true, 'Please provide an exam date'],
    },
    time: {
        type: String, // Stored as HH:MM
        default: '',
    },
    isReminderSent: {
        type: Boolean,
        default: false,
    }
}, { timestamps: true });

// Index for efficient querying by user and date
examSchema.index({ userId: 1, date: 1 });

const Exam = mongoose.models.exam || mongoose.model('Exam', examSchema);
export default Exam;
