import Notification from '../models/Notification.js';

export const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ recipientId: req.user._id })
            .populate('actorId', 'username profileImage')
            .sort({ createdAt: -1 })
            .limit(30);

        const unreadCount = await Notification.countDocuments({
            recipientId: req.user._id,
            readAt: null,
        });

        res.json({
            success: true,
            data: notifications,
            unreadCount,
        });
    } catch (error) {
        next(error);
    }
};

export const markNotificationRead = async (req, res, next) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, recipientId: req.user._id },
            { readAt: new Date() },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ success: false, error: 'Notification not found' });
        }

        res.json({ success: true, data: notification });
    } catch (error) {
        next(error);
    }
};

export const markAllNotificationsRead = async (req, res, next) => {
    try {
        await Notification.updateMany(
            { recipientId: req.user._id, readAt: null },
            { readAt: new Date() }
        );

        res.json({ success: true });
    } catch (error) {
        next(error);
    }
};
