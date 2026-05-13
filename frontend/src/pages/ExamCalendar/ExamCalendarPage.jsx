import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  NotebookPen,
  Plus,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { examService } from '../../services/examService';

const WEEK_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const SUBJECT_STYLES = [
  {
    dot: 'bg-violet-500',
    text: 'text-violet-600',
    badge: 'bg-violet-50 text-violet-600',
    soft: 'from-violet-50 to-fuchsia-50',
    tint: 'border-violet-200 bg-[linear-gradient(135deg,#f5f0ff_0%,#fff7fd_100%)] shadow-[inset_0_0_0_1px_rgba(139,92,246,0.08)]',
  },
  {
    dot: 'bg-rose-500',
    text: 'text-rose-500',
    badge: 'bg-rose-50 text-rose-500',
    soft: 'from-rose-50 to-orange-50',
    tint: 'border-rose-200 bg-[linear-gradient(135deg,#fff1f2_0%,#fff7ed_100%)] shadow-[inset_0_0_0_1px_rgba(244,63,94,0.08)]',
  },
  {
    dot: 'bg-emerald-500',
    text: 'text-emerald-600',
    badge: 'bg-emerald-50 text-emerald-600',
    soft: 'from-emerald-50 to-teal-50',
    tint: 'border-emerald-200 bg-[linear-gradient(135deg,#ecfdf5_0%,#effffd_100%)] shadow-[inset_0_0_0_1px_rgba(16,185,129,0.08)]',
  },
  {
    dot: 'bg-blue-500',
    text: 'text-blue-500',
    badge: 'bg-blue-50 text-blue-500',
    soft: 'from-blue-50 to-cyan-50',
    tint: 'border-blue-200 bg-[linear-gradient(135deg,#eff6ff_0%,#ecfeff_100%)] shadow-[inset_0_0_0_1px_rgba(59,130,246,0.08)]',
  },
  {
    dot: 'bg-amber-500',
    text: 'text-amber-600',
    badge: 'bg-amber-50 text-amber-600',
    soft: 'from-amber-50 to-orange-50',
    tint: 'border-amber-200 bg-[linear-gradient(135deg,#fffbeb_0%,#fff7ed_100%)] shadow-[inset_0_0_0_1px_rgba(245,158,11,0.08)]',
  },
  {
    dot: 'bg-fuchsia-500',
    text: 'text-fuchsia-500',
    badge: 'bg-fuchsia-50 text-fuchsia-500',
    soft: 'from-fuchsia-50 to-violet-50',
    tint: 'border-fuchsia-200 bg-[linear-gradient(135deg,#fdf4ff_0%,#f5f3ff_100%)] shadow-[inset_0_0_0_1px_rgba(217,70,239,0.08)]',
  },
];

const WEEKDAY_STYLES = [
  'from-violet-100 to-indigo-100 text-violet-700 border-violet-200',
  'from-blue-100 to-cyan-100 text-blue-700 border-blue-200',
  'from-emerald-100 to-teal-100 text-emerald-700 border-emerald-200',
  'from-amber-100 to-orange-100 text-amber-700 border-amber-200',
  'from-rose-100 to-pink-100 text-rose-700 border-rose-200',
  'from-fuchsia-100 to-violet-100 text-fuchsia-700 border-fuchsia-200',
  'from-orange-100 to-red-100 text-orange-700 border-orange-200',
];

const DAY_BACKGROUNDS = [
  'bg-[linear-gradient(135deg,#ffffff_0%,#f5f3ff_100%)] border-violet-100',
  'bg-[linear-gradient(135deg,#ffffff_0%,#eff6ff_100%)] border-blue-100',
  'bg-[linear-gradient(135deg,#ffffff_0%,#ecfdf5_100%)] border-emerald-100',
  'bg-[linear-gradient(135deg,#ffffff_0%,#fff7ed_100%)] border-orange-100',
  'bg-[linear-gradient(135deg,#ffffff_0%,#fdf2f8_100%)] border-pink-100',
];

const pageVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 220, damping: 22 },
  },
};

const formatMonthLabel = (date) =>
  new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);

const normalizeDateKey = (dateValue) => {
  if (typeof dateValue === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateValue)) {
    return dateValue.slice(0, 10);
  }

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatTimeLabel = (timeValue) => {
  if (!timeValue) return '--:--';
  const [hours, minutes] = timeValue.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

const formatUpcomingDate = (dateString, timeString) => {
  if (!dateString) {
    return `No date - ${formatTimeLabel(timeString)}`;
  }

  const formattedDate = new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${formattedDate} - ${formatTimeLabel(timeString)}`;
};

const startOffsetForMonth = (date) => {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  return (firstDay.getDay() + 6) % 7;
};

const buildCalendarDays = (date) => {
  const offset = startOffsetForMonth(date);
  const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const monthDays = Array.from({ length: daysInMonth }, (_, index) => (
    new Date(date.getFullYear(), date.getMonth(), index + 1)
  ));

  return [
    ...Array.from({ length: offset }, (_, index) => ({ type: 'empty', id: `empty-${index}` })),
    ...monthDays.map((day) => ({ type: 'day', date: day, id: normalizeDateKey(day) })),
  ];
};

const getDaysUntil = (dateString) => {
  if (!dateString) return Number.NaN;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateString);
  if (Number.isNaN(target.getTime())) return Number.NaN;

  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

const formatDaysUntil = (dateString) => {
  const daysLeft = getDaysUntil(dateString);
  if (Number.isNaN(daysLeft)) return 'Unscheduled';
  if (daysLeft < 0) return 'Past';
  if (daysLeft === 0) return 'Today';
  if (daysLeft === 1) return 'Tomorrow';
  return `In ${daysLeft} days`;
};

const getSubjectStyle = (subject = '') => {
  const safeSubject = String(subject || '');
  const code = safeSubject.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return SUBJECT_STYLES[code % SUBJECT_STYLES.length];
};

const normalizeExam = (exam = {}) => ({
  ...exam,
  id: exam.id || exam._id,
  subject: exam.subject || 'Untitled exam',
  date: exam.date || '',
  time: exam.time || '',
});

const ExamCalendarPage = () => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formState, setFormState] = useState({
    subject: '',
    date: '',
    time: '',
    notes: '',
  });

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const data = await examService.getExams();
        setEvents(Array.isArray(data) ? data.map(normalizeExam) : []);
      } catch {
        toast.error('Failed to load exams.');
        setEvents([]);
      } finally {
        setIsLoading(false);
      }
    };

    if (!userId) {
      setIsLoading(false);
      return;
    }

    fetchExams();
  }, [userId]);

  const eventsByDate = useMemo(
    () =>
      events.reduce((accumulator, event) => {
        const key = normalizeDateKey(event.date);
        if (!key) return accumulator;

        if (!accumulator[key]) accumulator[key] = [];
        accumulator[key].push(event);
        return accumulator;
      }, {}),
    [events],
  );

  const calendarDays = useMemo(() => buildCalendarDays(currentMonth), [currentMonth]);

  const upcomingExams = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return [...events]
      .sort(
        (a, b) =>
          new Date(`${a.date}T${a.time || '00:00'}`) -
          new Date(`${b.date}T${b.time || '00:00'}`),
      )
      .filter((event) => event.date && new Date(event.date) >= today)
      .slice(0, 5);
  }, [events]);

  const legendItems = useMemo(() => {
    const subjects = Array.from(new Set(events.map((event) => event.subject).filter(Boolean))).slice(0, 6);
    return subjects.map((subject) => ({ subject, style: getSubjectStyle(subject) }));
  }, [events]);

  const handleInputChange = (field) => (event) => {
    setFormState((previous) => ({ ...previous, [field]: event.target.value }));
  };

  const handleAddExam = async (event) => {
    event.preventDefault();

    if (!formState.subject.trim() || !formState.date) {
      toast.error('Please add at least a subject and date.');
      return;
    }

    try {
      const newExam = await examService.addExam({
        subject: formState.subject.trim(),
        date: formState.date,
        time: formState.time,
        notes: formState.notes,
      });

      setEvents((previous) => [...previous, normalizeExam(newExam)]);
      setFormState({ subject: '', date: '', time: '', notes: '' });
      toast.success('Exam added to your calendar.');
    } catch {
      toast.error('Failed to add exam.');
    }
  };

  const handleDeleteExam = async (eventId) => {
    try {
      await examService.deleteExam(eventId);
      setEvents((previous) =>
        previous.filter((event) => event.id !== eventId && event._id !== eventId),
      );
      toast.success('Exam removed.');
    } catch {
      toast.error('Failed to remove exam.');
    }
  };

  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      className="min-h-screen bg-transparent"
      initial="hidden"
      animate="visible"
      variants={pageVariants}
    >
      <div className="mx-auto max-w-[1520px]">
        <motion.section
          variants={itemVariants}
          className="relative overflow-hidden rounded-[24px] border border-violet-100/80 bg-[linear-gradient(120deg,#fbfbff_0%,#fff7f2_48%,#f6efff_100%)] px-6 py-7 shadow-[0_22px_60px_rgba(137,107,255,0.10)] sm:px-8 lg:px-10"
        >
          <div className="absolute inset-y-0 right-0 hidden w-[42%] lg:block">
            <div className="absolute right-32 top-6 h-4 w-4 rounded-full bg-violet-300/60" />
            <div className="absolute right-12 top-16 h-3 w-3 rotate-45 rounded-sm bg-orange-200/80" />
            <div className="absolute right-44 top-28 h-3 w-3 rotate-45 rounded-sm bg-indigo-200/80" />
            <div className="absolute bottom-6 right-16 h-36 w-36 rounded-full bg-violet-200/30 blur-3xl" />

            <div className="absolute bottom-0 right-36 h-28 w-20 rounded-t-[28px] bg-gradient-to-b from-indigo-200/70 to-violet-300/20 blur-[1px]" />
            <div className="absolute bottom-7 right-24 h-28 w-28 rounded-[22px] bg-gradient-to-br from-violet-500 to-indigo-500 shadow-[0_18px_40px_rgba(99,102,241,0.28)]">
              <div className="absolute left-5 top-0 h-7 w-3 -translate-y-1/2 rounded-full bg-violet-300" />
              <div className="absolute right-5 top-0 h-7 w-3 -translate-y-1/2 rounded-full bg-violet-300" />
              <div className="absolute inset-x-0 top-0 h-8 rounded-t-[22px] bg-violet-600/90" />
              <div className="grid grid-cols-3 gap-3 px-5 pb-5 pt-12">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="aspect-square rounded-md bg-white/70" />
                ))}
              </div>
            </div>

            <div className="absolute bottom-6 right-4 flex h-28 w-28 items-center justify-center rounded-full border-[10px] border-violet-500 bg-white shadow-[0_20px_40px_rgba(168,85,247,0.18)]">
              <div className="absolute h-1 w-1 rounded-full bg-violet-500" />
              <div className="absolute h-9 w-[3px] -translate-y-2 rounded-full bg-violet-500" />
              <div className="absolute h-[3px] w-7 translate-x-2 rounded-full bg-violet-500" />
              <div className="absolute inset-3 rounded-full border border-violet-100" />
            </div>
          </div>

          <div className="relative z-10 flex items-center gap-5">
            <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-[0_14px_28px_rgba(99,102,241,0.25)]">
              <CalendarDays className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-[2.45rem]">
                Exam Calendar
              </h1>
              <p className="mt-2 text-sm font-medium text-slate-600 sm:text-lg">
                Plan ahead and stay prepared for every exam.
              </p>
            </div>
          </div>
        </motion.section>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_410px]">
          <motion.section
            variants={itemVariants}
            className="rounded-[24px] border border-violet-100/80 bg-[radial-gradient(circle_at_top_left,rgba(168,85,247,0.10),transparent_28%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.09),transparent_24%),linear-gradient(180deg,#ffffff_0%,#fbfcff_100%)] p-4 shadow-[0_18px_48px_rgba(15,23,42,0.06)] sm:p-6"
          >
            <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#ffedd5,#fed7aa)] text-orange-500 shadow-sm">
                  <CalendarDays className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-[2rem]">
                    {formatMonthLabel(currentMonth)}
                  </h2>
                  <p className="text-sm font-semibold text-violet-500">Only this month is shown</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentMonth(
                        (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
                      )
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-[16px] border border-violet-100 bg-white text-violet-500 shadow-sm transition-colors hover:bg-violet-50"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() =>
                      setCurrentMonth(
                        (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
                      )
                    }
                    className="flex h-11 w-11 items-center justify-center rounded-[16px] border border-violet-100 bg-white text-violet-500 shadow-sm transition-colors hover:bg-violet-50"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 self-start xl:self-auto">
                <button
                  onClick={goToToday}
                  className="rounded-[16px] border border-violet-200 bg-[linear-gradient(135deg,#f5f3ff,#ede9fe)] px-5 py-3 text-sm font-bold text-violet-600 shadow-sm"
                >
                  Today
                </button>
                <button
                  type="button"
                  className="inline-flex min-w-[132px] items-center justify-between rounded-[16px] border border-blue-100 bg-[linear-gradient(135deg,#ffffff,#eff6ff)] px-5 py-3 text-sm font-bold text-slate-800 shadow-sm"
                >
                  Month
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {WEEK_DAYS.map((day, index) => (
                <div
                  key={day}
                  className={`rounded-[12px] border bg-gradient-to-br py-3 text-center text-xs font-black tracking-wide sm:text-sm ${WEEKDAY_STYLES[index]}`}
                >
                  {day}
                </div>
              ))}

              {calendarDays.map((calendarItem, index) => {
                if (calendarItem.type === 'empty') {
                  return <div key={calendarItem.id} className="min-h-[96px] rounded-[12px] border border-dashed border-slate-100 bg-white/35 sm:min-h-[112px]" />;
                }

                const date = calendarItem.date;
                const key = normalizeDateKey(date);
                const dayEvents = eventsByDate[key] || [];
                const todayMatch = key === normalizeDateKey(new Date());
                const firstEvent = dayEvents[0];
                const subjectStyle = firstEvent ? getSubjectStyle(firstEvent.subject) : null;
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                const baseDayStyle = isWeekend
                  ? 'bg-[linear-gradient(135deg,#fff7ed_0%,#fdf2f8_100%)] border-orange-100'
                  : DAY_BACKGROUNDS[index % DAY_BACKGROUNDS.length];

                return (
                  <div
                    key={key}
                    className={[
                      'min-h-[96px] rounded-[12px] border p-2.5 transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(99,102,241,0.10)] sm:min-h-[112px] sm:p-3.5',
                      todayMatch
                        ? 'border-violet-400 bg-[linear-gradient(135deg,#ede9fe_0%,#fce7f3_100%)] shadow-[inset_0_0_0_1px_rgba(168,85,247,0.24),0_12px_28px_rgba(139,92,246,0.12)]'
                        : subjectStyle
                          ? subjectStyle.tint
                          : baseDayStyle,
                    ].join(' ')}
                  >
                    <div className="flex items-start justify-between gap-2">
                      {todayMatch ? (
                        <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-violet-500 px-1 text-xs font-black text-white">
                          {date.getDate()}
                        </span>
                      ) : (
                        <span
                          className={[
                            'text-base font-black sm:text-[1.05rem]',
                            isWeekend ? 'text-orange-600' : 'text-slate-950',
                          ].join(' ')}
                        >
                          {date.getDate()}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 space-y-1.5">
                      {dayEvents.slice(0, 2).map((event) => {
                        const style = getSubjectStyle(event.subject);
                        return (
                          <div
                            key={event.id || event._id}
                            className={`flex items-start gap-1.5 text-xs font-semibold sm:text-sm ${style.text}`}
                          >
                            <span className={`mt-1 inline-block h-2 w-2 shrink-0 rounded-full ${style.dot}`} />
                            <span className="line-clamp-2">{event.subject}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mx-auto mt-6 flex w-fit max-w-full flex-wrap items-center justify-center gap-5 rounded-[16px] border border-slate-200 bg-white px-5 py-3 shadow-sm">
              {legendItems.length > 0 ? (
                legendItems.map(({ subject, style }) => (
                  <div key={subject} className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                    <span className={`h-3 w-3 rounded-full ${style.dot}`} />
                    {subject}
                  </div>
                ))
              ) : (
                <div className="text-sm text-slate-400">Add exams to build your legend</div>
              )}
            </div>
          </motion.section>

          <motion.aside variants={itemVariants} className="space-y-5">
            <section className="rounded-[24px] border border-slate-200/80 bg-[linear-gradient(180deg,#ffffff_0%,#fbfcff_100%)] p-5 shadow-[0_18px_48px_rgba(15,23,42,0.06)] sm:p-6">
              <div className="mb-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-[0_14px_28px_rgba(99,102,241,0.25)]">
                  <Plus className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-[1.7rem]">
                    Add exam
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    Keep your schedule updated in seconds.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddExam} className="space-y-4">
                <input
                  type="text"
                  value={formState.subject}
                  onChange={handleInputChange('subject')}
                  placeholder="Subject name"
                  className="h-12 w-full rounded-[12px] border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 outline-none transition-all focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="relative">
                    <input
                      type="date"
                      value={formState.date}
                      onChange={handleInputChange('date')}
                      className="h-12 w-full rounded-[12px] border border-slate-200 bg-white px-4 pr-11 text-sm font-medium text-slate-700 outline-none transition-all focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
                    />
                    <CalendarDays className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>

                  <div className="relative">
                    <input
                      type="time"
                      value={formState.time}
                      onChange={handleInputChange('time')}
                      className="h-12 w-full rounded-[12px] border border-slate-200 bg-white px-4 pr-11 text-sm font-medium text-slate-700 outline-none transition-all focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
                    />
                    <Clock3 className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  </div>
                </div>

                <input
                  type="text"
                  value={formState.notes}
                  onChange={handleInputChange('notes')}
                  placeholder="Notes (optional)"
                  className="h-12 w-full rounded-[12px] border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 outline-none transition-all focus:border-violet-200 focus:ring-2 focus:ring-violet-100"
                />

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r from-violet-600 to-blue-500 px-5 py-3.5 text-base font-bold text-white shadow-[0_16px_32px_rgba(99,102,241,0.22)] transition-all hover:from-violet-700 hover:to-blue-600"
                >
                  <Plus className="h-4 w-4" />
                  Add to calendar
                </button>
              </form>
            </section>

            <section className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-[linear-gradient(180deg,#ffffff_0%,#fbfcff_100%)] shadow-[0_18px_48px_rgba(15,23,42,0.06)]">
              <div className="p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-orange-50 text-orange-500">
                  <Clock3 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-[1.65rem]">
                    Upcoming exams
                  </h2>
                  <p className="mt-1 text-sm font-medium text-slate-500">
                    A quick list of what&apos;s next.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {upcomingExams.length > 0 ? (
                  upcomingExams.map((exam) => {
                    const style = getSubjectStyle(exam.subject);

                    return (
                      <div
                        key={exam.id || exam._id}
                        className="group flex items-start gap-3 rounded-[14px] bg-white py-2.5 transition-colors hover:bg-slate-50/80"
                      >
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br ${style.soft}`}
                        >
                          <NotebookPen className={`h-5 w-5 ${style.text}`} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <p className="truncate text-[1.02rem] font-black text-slate-950">
                                {exam.subject}
                              </p>
                              <p className="mt-1 text-sm font-medium text-slate-500">
                                {formatUpcomingDate(exam.date, exam.time)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className={`rounded-[10px] px-3 py-1.5 text-xs font-bold sm:text-sm ${style.badge}`}>
                                {formatDaysUntil(exam.date)}
                              </span>
                              <button
                                onClick={() => handleDeleteExam(exam.id || exam._id)}
                                className="rounded-xl p-2 text-slate-300 opacity-0 transition-all hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                                aria-label={`Delete ${exam.subject}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded-[20px] border border-dashed border-slate-200 bg-slate-50 p-5 text-sm font-medium text-slate-500">
                    No exams added yet.
                  </div>
                )}
              </div>
              </div>

              <button
                type="button"
                className="flex w-full items-center gap-2 border-t border-slate-100 px-5 py-5 text-base font-bold text-violet-600 transition-colors hover:text-violet-700 sm:px-6"
              >
                View all exams
                <ChevronRight className="h-4 w-4" />
              </button>
            </section>

          </motion.aside>
        </div>
      </div>
    </motion.div>
  );
};

export default ExamCalendarPage;
