export const EXAM_STORAGE_PREFIX = 'exam-calendar-events';
export const EXAM_REMINDERS_CHANGED_EVENT = 'exam-reminders-changed';
const EXAM_REMINDER_LOG_PREFIX = 'exam-calendar-reminded';
const DEFAULT_EXAM_TIME = '09:00';
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

export const getExamStorageKey = (userId) => `${EXAM_STORAGE_PREFIX}:${userId || 'guest'}`;

const getReminderLogKey = (userId) => `${EXAM_REMINDER_LOG_PREFIX}:${userId || 'guest'}`;

export const emitExamRemindersChanged = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new window.CustomEvent(EXAM_REMINDERS_CHANGED_EVENT));
};

const parseReminderLog = (rawValue) => {
  if (!rawValue) {
    return {};
  }

  try {
    const parsed = JSON.parse(rawValue);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

export const getBrowserNotificationPermission = () => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  return window.Notification.permission;
};

export const canSendBrowserNotifications = () => getBrowserNotificationPermission() === 'granted';

export const requestBrowserNotificationPermission = async () => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }

  return window.Notification.requestPermission();
};

export const readStoredExams = (userId) => {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(getExamStorageKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveStoredExams = (userId, exams) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(getExamStorageKey(userId), JSON.stringify(exams));
  emitExamRemindersChanged();
};

const readReminderLog = (userId) => {
  if (typeof window === 'undefined') {
    return {};
  }

  return parseReminderLog(window.localStorage.getItem(getReminderLogKey(userId)));
};

const writeReminderLog = (userId, reminderLog) => {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(getReminderLogKey(userId), JSON.stringify(reminderLog));
  emitExamRemindersChanged();
};

const buildExamDateTime = (exam) => new Date(`${exam.date}T${exam.time || DEFAULT_EXAM_TIME}`);

export const getUpcomingExamReminders = (userId, now = new Date()) => {
  const exams = readStoredExams(userId);
  const reminderLog = readReminderLog(userId);

  const pendingReminders = exams.filter((exam) => {
    if (!exam?.id || !exam?.date) {
      return false;
    }

    const examDateTime = buildExamDateTime(exam);
    if (Number.isNaN(examDateTime.getTime())) {
      return false;
    }

    const reminderTime = new Date(examDateTime.getTime() - ONE_DAY_IN_MS);
    return now >= reminderTime && now < examDateTime && !reminderLog[exam.id];
  });

  return { pendingReminders, reminderLog };
};

export const markExamRemindersAsSent = (userId, exams, sentAt = new Date()) => {
  const reminderLog = readReminderLog(userId);
  const nextLog = { ...reminderLog };

  exams.forEach((exam) => {
    if (exam?.id) {
      nextLog[exam.id] = sentAt.toISOString();
    }
  });

  writeReminderLog(userId, nextLog);
};

export const formatExamReminderMessage = (exam) => {
  const examDateTime = buildExamDateTime(exam);
  const dateLabel = Number.isNaN(examDateTime.getTime())
    ? exam.date
    : examDateTime.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
  const timeLabel = exam.time
    ? examDateTime.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      })
    : 'time not set';

  return `${exam.subject} is scheduled for ${dateLabel} at ${timeLabel}.`;
};

export const showBrowserExamNotification = ({ title, body, tag }) => {
  if (typeof window === 'undefined' || !('Notification' in window) || window.Notification.permission !== 'granted') {
    return false;
  }

  try {
    new window.Notification(title, {
      body,
      tag,
    });

    return true;
  } catch {
    return false;
  }
};
