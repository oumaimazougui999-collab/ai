import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
    {
        recipientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        actorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        type: {
            type: String,
            enum: ['comment_reply', 'message_received'],
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
            trim: true,
        },
        link: {
            type: String,
            required: true,
        },
        readAt: {
            type: Date,
            default: null,
        },
        metadata: {
            documentId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'CommunityDocument',
            },
            commentId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Comment',
            },
            replyId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Comment',
            },
            conversationId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'MessageConversation',
            },
            messageId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'DirectMessage',
            },
        },
    },
    { timestamps: true }
);

notificationSchema.index({ recipientId: 1, readAt: 1, createdAt: -1 });

const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export default Notification;
