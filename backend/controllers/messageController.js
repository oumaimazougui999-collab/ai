import CommunityDocument from '../models/CommunityDocument.js';
import DirectMessage from '../models/DirectMessage.js';
import MessageConversation from '../models/MessageConversation.js';
import Notification from '../models/Notification.js';

const getId = (value) => value?._id?.toString?.() || value?.toString?.();

const buildConversationKey = (userA, userB, documentId) => {
  const participantKey = [getId(userA), getId(userB)].sort().join(':');
  return `${participantKey}:${getId(documentId)}`;
};

const toConversationPayload = (conversation, currentUserId, unreadCount = 0) => {
  const participants = conversation.participants || [];
  const otherParticipant =
    participants.find((participant) => getId(participant) !== currentUserId) || participants[0] || null;

  return {
    _id: conversation._id,
    conversationKey: conversation.conversationKey,
    participants,
    otherParticipant,
    document: conversation.documentId
      ? {
          _id: conversation.documentId._id,
          title: conversation.documentId.title,
          fileName: conversation.documentId.fileName,
          filePath: conversation.documentId.filePath,
          subject: conversation.documentId.subject,
          description: conversation.documentId.description,
          createdAt: conversation.documentId.createdAt,
          uploader: conversation.documentId.userId || null,
        }
      : null,
    lastMessage: conversation.lastMessage || '',
    lastMessageAt: conversation.lastMessageAt,
    lastMessageSender: conversation.lastMessageSender,
    unreadCount,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  };
};

const ensureParticipantConversation = async (conversationId, userId) => {
  return MessageConversation.findOne({
    _id: conversationId,
    participants: userId,
  })
    .populate('participants', 'username profileImage email')
    .populate({
      path: 'documentId',
      select: 'title fileName filePath subject description createdAt userId',
      populate: {
        path: 'userId',
        select: 'username profileImage email',
      },
    });
};

export const startConversationFromDocument = async (req, res, next) => {
  try {
    const document = await CommunityDocument.findById(req.params.documentId).populate(
      'userId',
      'username profileImage email'
    );

    if (!document || document.status !== 'active') {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    if (getId(document.userId) === req.user._id.toString()) {
      return res.status(400).json({ success: false, error: 'You already uploaded this document' });
    }

    const conversationKey = buildConversationKey(req.user._id, document.userId, document._id);

    let conversation = await MessageConversation.findOne({ conversationKey })
      .populate('participants', 'username profileImage email')
      .populate({
        path: 'documentId',
        select: 'title fileName filePath subject description createdAt userId',
        populate: {
          path: 'userId',
          select: 'username profileImage email',
        },
      });

    if (!conversation) {
      conversation = await MessageConversation.create({
        conversationKey,
        participants: [req.user._id, document.userId._id],
        documentId: document._id,
        createdBy: req.user._id,
        lastMessage: '',
        lastMessageAt: new Date(),
      });

      conversation = await ensureParticipantConversation(conversation._id, req.user._id);
    }

    res.status(201).json({
      success: true,
      data: toConversationPayload(conversation, req.user._id.toString(), 0),
    });
  } catch (error) {
    next(error);
  }
};

export const getConversations = async (req, res, next) => {
  try {
    const conversations = await MessageConversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'username profileImage email')
      .populate({
        path: 'documentId',
        select: 'title fileName filePath subject description createdAt userId',
        populate: {
          path: 'userId',
          select: 'username profileImage email',
        },
      })
      .sort({ lastMessageAt: -1 });

    const currentUserId = req.user._id.toString();

    const payload = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await DirectMessage.countDocuments({
          conversationId: conversation._id,
          senderId: { $ne: req.user._id },
          readBy: { $ne: req.user._id },
        });

        return toConversationPayload(conversation, currentUserId, unreadCount);
      })
    );

    res.json({
      success: true,
      data: payload,
      unreadCount: payload.reduce((sum, conversation) => sum + conversation.unreadCount, 0),
    });
  } catch (error) {
    next(error);
  }
};

export const getConversationDetail = async (req, res, next) => {
  try {
    const conversation = await ensureParticipantConversation(req.params.id, req.user._id);

    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversation not found' });
    }

    await DirectMessage.updateMany(
      {
        conversationId: conversation._id,
        senderId: { $ne: req.user._id },
        readBy: { $ne: req.user._id },
      },
      {
        $addToSet: { readBy: req.user._id },
      }
    );

    await Notification.updateMany(
      {
        recipientId: req.user._id,
        type: 'message_received',
        readAt: null,
        'metadata.conversationId': conversation._id,
      },
      {
        readAt: new Date(),
      }
    );

    const messages = await DirectMessage.find({
      conversationId: conversation._id,
    })
      .populate('senderId', 'username profileImage email')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: {
        conversation: toConversationPayload(conversation, req.user._id.toString(), 0),
        messages,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (req, res, next) => {
  try {
    const content = req.body?.content?.trim();

    if (!content) {
      return res.status(400).json({ success: false, error: 'Message content is required' });
    }

    const conversation = await ensureParticipantConversation(req.params.id, req.user._id);

    if (!conversation) {
      return res.status(404).json({ success: false, error: 'Conversation not found' });
    }

    const message = await DirectMessage.create({
      conversationId: conversation._id,
      senderId: req.user._id,
      content,
      readBy: [req.user._id],
    });

    conversation.lastMessage = content;
    conversation.lastMessageAt = message.createdAt;
    conversation.lastMessageSender = req.user._id;
    await conversation.save();

    const populatedMessage = await DirectMessage.findById(message._id).populate(
      'senderId',
      'username profileImage email'
    );

    const recipient = conversation.participants.find(
      (participant) => getId(participant) !== req.user._id.toString()
    );

    if (recipient) {
      await Notification.create({
        recipientId: recipient._id || recipient,
        actorId: req.user._id,
        type: 'message_received',
        title: `New message from ${req.user.username || 'a student'}`,
        message: content.length > 120 ? `${content.slice(0, 117)}...` : content,
        link: `/messages?conversation=${conversation._id}`,
        metadata: {
          documentId: conversation.documentId?._id || conversation.documentId || null,
          conversationId: conversation._id,
          messageId: message._id,
        },
      });
    }

    res.status(201).json({
      success: true,
      data: populatedMessage,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleLikeMessage = async (req, res, next) => {
  try {
    const message = await DirectMessage.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ success: false, error: 'Message not found' });
    }

    const conversation = await MessageConversation.findOne({
      _id: message.conversationId,
      participants: req.user._id,
    });

    if (!conversation) {
      return res.status(403).json({ success: false, error: 'Not authorized' });
    }

    const currentUserId = req.user._id.toString();
    const likeIndex = message.likes.findIndex((like) => getId(like) === currentUserId);

    if (likeIndex > -1) {
      message.likes.splice(likeIndex, 1);
    } else {
      message.likes.push(req.user._id);
    }

    await message.save();

    res.json({
      success: true,
      data: {
        likesCount: message.likes.length,
        isLiked: likeIndex === -1,
      },
    });
  } catch (error) {
    next(error);
  }
};
