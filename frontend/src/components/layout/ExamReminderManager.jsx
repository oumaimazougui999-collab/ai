import React, { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  EXAM_REMINDERS_CHANGED_EVENT,
  formatExamReminderMessage,
  getUpcomingExamReminders,
  markExamRemindersAsSent,
  showBrowserExamNotification,
} from '../../utils/examReminders';

const CHECK_INTERVAL_MS = 60 * 1000;

const ExamReminderManager = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?._id || user.role === 'admin') {
      return undefined;
    }

    const maybeSendReminders = () => {
      const { pendingReminders } = getUpcomingExamReminders(user._id, new Date());
      if (pendingReminders.length === 0) {
        return;
      }

      pendingReminders.forEach((exam) => {
        const message = formatExamReminderMessage(exam);
        showBrowserExamNotification({
          title: 'Exam reminder',
          body: message,
          tag: `exam-reminder-${exam.id}`,
        });
        toast(message, {
          icon: '🔔',
        });
      });

      markExamRemindersAsSent(user._id, pendingReminders);
    };

    maybeSendReminders();

    window.addEventListener(EXAM_REMINDERS_CHANGED_EVENT, maybeSendReminders);
    window.addEventListener('focus', maybeSendReminders);
    const intervalId = window.setInterval(maybeSendReminders, CHECK_INTERVAL_MS);

    return () => {
      window.removeEventListener(EXAM_REMINDERS_CHANGED_EVENT, maybeSendReminders);
      window.removeEventListener('focus', maybeSendReminders);
      window.clearInterval(intervalId);
    };
  }, [user]);

  return null;
};

export default ExamReminderManager;
