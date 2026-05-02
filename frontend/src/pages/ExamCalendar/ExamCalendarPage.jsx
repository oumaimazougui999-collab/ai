import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  getBrowserNotificationPermission,
  getExamStorageKey,
  requestBrowserNotificationPermission,
} from '../../utils/examReminders';

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const formatMonthLabel = (date) =>
  new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(date);

const formatTimeLabel = (timeValue) => {
  if (!timeValue) {
    return 'Time not set';
  }

  const [hours, minutes] = timeValue.split(':').map(Number);
  const date = new Date();
  date.setHours(hours || 0, minutes || 0, 0, 0);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};

const startOfCalendarGrid = (date) => {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const dayOfWeek = (firstDay.getDay() + 6) % 7;
  firstDay.setDate(firstDay.getDate() - dayOfWeek);
  return firstDay;
};

const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);

const normalizeDateKey = (dateValue) => {
  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const ExamCalendarPage = () => {
  const { user } = useAuth();
  const storageKey = getExamStorageKey(user?._id);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [events, setEvents] = useState([]);
  const [formState, setFormState] = useState({
    subject: '',
    date: '',
    time: '',
  });
  const [notificationPermission, setNotificationPermission] = useState(() => getBrowserNotificationPermission());

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      setEvents(raw ? JSON.parse(raw) : []);
    } catch (error) {
      console.error('Failed to load exam calendar events.', error);
      setEvents([]);
    }
  }, [storageKey]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(events));
  }, [events, storageKey]);

  useEffect(() => {
    setNotificationPermission(getBrowserNotificationPermission());
  }, []);

  const eventsByDate = useMemo(() => {
    return events.reduce((accumulator, event) => {
      const dateKey = normalizeDateKey(event.date);
      if (!accumulator[dateKey]) {
        accumulator[dateKey] = [];
      }
      accumulator[dateKey].push(event);
      return accumulator;
    }, {});
  }, [events]);

  const calendarDays = useMemo(() => {
    const firstVisibleDay = startOfCalendarGrid(currentMonth);
    const lastDayOfMonth = endOfMonth(currentMonth);
    const totalDays =
      Math.floor((lastDayOfMonth.getTime() - firstVisibleDay.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return Array.from({ length: totalDays }, (_, index) => {
      const date = new Date(firstVisibleDay);
      date.setDate(firstVisibleDay.getDate() + index);
      return date;
    });
  }, [currentMonth]);

  const upcomingExams = useMemo(() => {
    const now = new Date();
    return [...events]
      .sort((a, b) => new Date(`${a.date}T${a.time || '00:00'}`) - new Date(`${b.date}T${b.time || '00:00'}`))
      .filter((event) => new Date(`${event.date}T${event.time || '00:00'}`) >= new Date(now.setHours(0, 0, 0, 0)));
  }, [events]);

  const handlePreviousMonth = () => {
    setCurrentMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() + 1, 1));
  };

  const handleInputChange = (field) => (event) => {
    setFormState((previous) => ({
      ...previous,
      [field]: event.target.value,
    }));
  };

  const handleAddExam = (event) => {
    event.preventDefault();

    if (!formState.subject.trim() || !formState.date) {
      toast.error('Please add at least a subject and date.');
      return;
    }

    const newEvent = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      subject: formState.subject.trim(),
      date: formState.date,
      time: formState.time,
    };

    setEvents((previous) => [...previous, newEvent]);
    setFormState({
      subject: '',
      date: '',
      time: '',
    });
    toast.success('Exam added to your calendar.');
  };

  const handleDeleteExam = (eventId) => {
    setEvents((previous) => previous.filter((event) => event.id !== eventId));
    toast.success('Exam removed.');
  };

  const handleEnableReminders = async () => {
    const permission = await requestBrowserNotificationPermission();
    setNotificationPermission(permission);

    if (permission === 'granted') {
      toast.success('Exam reminders enabled.');
      return;
    }

    if (permission === 'denied') {
      toast.error('Browser notifications are blocked for this site.');
      return;
    }

    if (permission === 'unsupported') {
      toast.error('This browser does not support notifications.');
    }
  };

  return (
    <div className="page-shell relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.10),transparent_22%),radial-gradient(circle_at_top_right,rgba(96,165,250,0.10),transparent_26%),linear-gradient(180deg,#fbfcff_0%,#f5f8ff_100%)]" />

      <section className="rounded-[30px] border border-[#e9edf7] bg-[linear-gradient(135deg,#ffffff_0%,#fefaf3_24%,#f6f8ff_100%)] px-6 py-6 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        <h1 className="text-[2.4rem] font-semibold leading-tight tracking-[-0.05em] text-slate-950">
          Exam Calendar
        </h1>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
        <section className="rounded-[32px] border border-[#dbe7fb] bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(96,165,250,0.12),transparent_22%),linear-gradient(180deg,#ffffff_0%,#f6f9ff_100%)] p-6 shadow-[0_20px_60px_rgba(15,23,42,0.08)] animate-fade-soft">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_16px_34px_rgba(249,115,22,0.32)]">
                <CalendarDays className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{formatMonthLabel(currentMonth)}</h2>
                <p className="text-sm text-slate-500">Plan ahead and keep every exam in view.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handlePreviousMonth}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d7e1f4] bg-white text-slate-700 shadow-sm transition hover:bg-[#f8fbff]"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={2.4} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d7e1f4] bg-white text-slate-700 shadow-sm transition hover:bg-[#f8fbff]"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={2.4} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3">
            {WEEK_DAYS.map((day) => (
              <div
                key={day}
                className="rounded-2xl bg-[linear-gradient(180deg,#eef4ff_0%,#e8f0ff_100%)] px-3 py-3 text-center text-xs font-bold uppercase tracking-[0.18em] text-slate-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
              >
                {day}
              </div>
            ))}

            {calendarDays.map((date) => {
              const dateKey = normalizeDateKey(date);
              const dayEvents = eventsByDate[dateKey] || [];
              const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
              const isToday = normalizeDateKey(date) === normalizeDateKey(new Date());

              return (
                <div
                  key={dateKey}
                  className={`min-h-[122px] rounded-[24px] border p-3 transition-all hover-lift-soft ${
                    isCurrentMonth
                      ? 'border-[#d9e4f6] bg-[linear-gradient(180deg,#ffffff_0%,#fbfdff_100%)]'
                      : 'border-[#e3e9f4] bg-[linear-gradient(180deg,#f8fbff_0%,#f3f6fb_100%)]'
                  } ${isToday ? 'border-sky-300 ring-2 ring-sky-200 shadow-[0_12px_28px_rgba(56,189,248,0.14)]' : 'hover:border-violet-200 hover:shadow-[0_10px_24px_rgba(91,76,246,0.08)]'}`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className={`text-sm font-semibold ${isCurrentMonth ? 'text-slate-900' : 'text-slate-400'}`}>
                      {date.getDate()}
                    </span>
                    {dayEvents.length > 0 && (
                      <span className="rounded-full bg-gradient-to-r from-sky-100 to-violet-100 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                        {dayEvents.length}
                      </span>
                    )}
                  </div>

                  <div className="space-y-2">
                    {dayEvents.slice(0, 2).map((exam) => (
                      <div
                        key={exam.id}
                        className="rounded-2xl bg-gradient-to-r from-sky-50 via-indigo-50 to-violet-50 px-2.5 py-2 text-xs text-slate-700 ring-1 ring-sky-100/70"
                      >
                        <p className="truncate font-semibold text-slate-900">{exam.subject}</p>
                        <p className="mt-1 truncate text-slate-500">{formatTimeLabel(exam.time)}</p>
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <p className="text-xs font-medium text-slate-500">+{dayEvents.length - 2} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-[32px] border border-[#dbe7fb] bg-[linear-gradient(180deg,#ffffff_0%,#f7fbff_100%)] p-6 shadow-[0_20px_55px_rgba(15,23,42,0.08)] animate-fade-soft" style={{ animationDelay: '0.06s' }}>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25">
                <Plus className="h-5 w-5" strokeWidth={2.4} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Add exam</h2>
                <p className="text-sm text-slate-500">Keep your schedule updated in seconds.</p>
              </div>
            </div>

            <div className="mb-4 rounded-[24px] border border-[#dbe7fb] bg-[linear-gradient(180deg,#f8fbff_0%,#f2f7ff_100%)] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <BellRing className="h-4 w-4" strokeWidth={2.2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">Exam reminders</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Get a browser notification 1 day before each exam on this device.
                  </p>
                  <div className="mt-3">
                    {notificationPermission === 'granted' ? (
                      <span className="inline-flex rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        Reminders enabled
                      </span>
                    ) : notificationPermission === 'denied' ? (
                      <span className="inline-flex rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">
                        Notifications blocked in browser settings
                      </span>
                    ) : notificationPermission === 'unsupported' ? (
                      <span className="inline-flex rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">
                        This browser does not support notifications
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleEnableReminders}
                        className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:from-indigo-600 hover:to-blue-600"
                      >
                        <BellRing className="h-4 w-4" strokeWidth={2.2} />
                        Enable reminders
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleAddExam} className="space-y-4">
              <input
                type="text"
                value={formState.subject}
                onChange={handleInputChange('subject')}
                placeholder="Subject name"
                className="soft-input w-full"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="date"
                  value={formState.date}
                  onChange={handleInputChange('date')}
                  className="soft-input w-full"
                />
                <input
                  type="time"
                  value={formState.time}
                  onChange={handleInputChange('time')}
                  className="soft-input w-full"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-indigo-500 to-violet-500 text-sm font-semibold text-white shadow-lg shadow-sky-300/40 transition hover:from-sky-600 hover:via-indigo-600 hover:to-violet-600"
              >
                <Plus className="h-4 w-4" strokeWidth={2.4} />
                Add to calendar
              </button>
            </form>
          </section>

          <section className="rounded-[32px] border border-[#dbe7fb] bg-[linear-gradient(180deg,#ffffff_0%,#fffaf4_100%)] p-6 shadow-[0_20px_55px_rgba(15,23,42,0.08)] animate-fade-soft" style={{ animationDelay: '0.12s' }}>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg shadow-amber-500/25">
                <Clock3 className="h-5 w-5" strokeWidth={2.4} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Upcoming exams</h2>
                <p className="text-sm text-slate-500">A quick list of what’s next.</p>
              </div>
            </div>

            <div className="space-y-3">
              {upcomingExams.length === 0 ? (
                <div className="rounded-[24px] border border-[#e7edf7] bg-[linear-gradient(180deg,#f8fbff_0%,#f4f7fb_100%)] px-4 py-5 text-sm text-slate-500">
                  No exams added yet.
                </div>
              ) : (
                upcomingExams.map((exam) => (
                  <div
                    key={exam.id}
                    className="rounded-[24px] border border-[#dfe7f5] bg-[linear-gradient(180deg,#ffffff_0%,#f6f9ff_55%,#fffaf5_100%)] p-4 shadow-[0_10px_24px_rgba(15,23,42,0.04)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{exam.subject}</p>
                        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                          {new Date(exam.date).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteExam(exam.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.2} />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="rounded-xl border border-sky-200 bg-gradient-to-r from-sky-50 to-violet-50 px-3 py-1.5 text-xs font-semibold text-sky-700">
                        {formatTimeLabel(exam.time)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default ExamCalendarPage;
