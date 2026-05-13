import mongoose from 'mongoose';

const messageConversationSchema = new mongoose.Schema(
  {
    conversationKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CommunityDocument',
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    lastMessage: {
      type: String,
      default: '',
      trim: true,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    lastMessageSender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

messageConversationSchema.index({ participants: 1, lastMessageAt: -1 });
messageConversationSchema.index({ documentId: 1, lastMessageAt: -1 });

const MessageConversation =
  mongoose.models.MessageConversation ||
  mongoose.model('MessageConversation', messageConversationSchema);

export default MessageConversation;
