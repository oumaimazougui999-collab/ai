import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  FileText,
  Flame,
  Layers3,
  Library,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { motion } from 'framer-motion';
import progressService from '../../services/progressService';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';

const clampPercentage = (value = 0) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

const normalizePayload = (response) => response?.data || response || {};

const shortenTitle = (title = 'Untitled document', maxLength = 24) => {
  if (title.length <= maxLength) return title;
  return `${title.slice(0, maxLength - 3)}...`;
};

const getDocumentName = (document) => document?.documentTitle || document?.title || document?.fileName || 'Untitled document';

const getAverageProgress = (documents = []) => {
  if (!documents.length) return 0;
  const total = documents.reduce((sum, document) => sum + clampPercentage(document.progress), 0);
  return Math.round(total / documents.length);
};

const getCompletedDocuments = (documents = []) => documents.filter((document) => clampPercentage(document.progress) >= 100).length;

const buildChartData = (documents, timeline) => {
  const source = timeline?.length
    ? timeline
    : documents.map((document) => ({
        label: shortenTitle(getDocumentName(document), 14),
        fullLabel: getDocumentName(document),
        value: document.progress,
      }));

  if (source.length) {
    return source.map((item, index) => ({
      name: item.label || `Doc ${index + 1}`,
      fullLabel: item.fullLabel || item.label || `Document ${index + 1}`,
      progress: clampPercentage(item.value),
    }));
  }

  return [
    { name: 'Start', fullLabel: 'Start studying', progress: 0 },
    { name: 'Next', fullLabel: 'Your next document', progress: 0 },
  ];
};

const StatTile = ({ accent, icon: Icon, label, value, sublabel }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    className={`relative min-h-[154px] overflow-hidden rounded-[22px] border p-5 shadow-[0_18px_50px_rgba(99,102,241,0.08)] ${accent.shell}`}
  >
    <div className={`absolute -right-7 bottom-[-34px] h-28 w-28 rotate-12 rounded-[24px] opacity-30 ${accent.ghost}`} />
    <div className="relative z-10 flex h-full items-center justify-between gap-5">
      <div className="min-w-0">
        <div className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border bg-white/70 ${accent.icon}`}>
          <Icon className="h-6 w-6" strokeWidth={2.3} />
        </div>
        <p className="text-sm font-bold text-slate-900">{label}</p>
        <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">{value}</p>
        <p className="mt-1 text-sm font-medium text-slate-500">{sublabel}</p>
      </div>
      <div className={`hidden h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-lg sm:flex ${accent.button}`}>
        <ArrowRight className="h-4 w-4" />
      </div>
    </div>
  </motion.div>
);

const SummaryRow = ({ icon: Icon, label, value, color = 'text-violet-600' }) => (
  <div className="flex items-center gap-3">
    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100">
      <Icon className={`h-4 w-4 ${color}`} strokeWidth={2.2} />
    </div>
    <span className="flex-1 text-sm font-medium text-slate-600">{label}</span>
    <span className="text-sm font-black text-slate-950">{value}</span>
  </div>
);

const ProgressPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        const result = await progressService.getDashboardData();
        if (mounted) {
          setDashboard(normalizePayload(result));
        }
      } catch (err) {
        console.error('Progress fetch error:', err);
        if (mounted) {
          setError(err?.message || err?.error || 'Failed to load progress.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, []);

  const documents = useMemo(() => dashboard?.documentProgress || [], [dashboard]);
  const overview = dashboard?.overview || {};
  const timeline = dashboard?.progressTimeline || [];
  const chartData = useMemo(() => buildChartData(documents, timeline), [documents, timeline]);
  const averageProgress = getAverageProgress(documents);
  const completedDocuments = getCompletedDocuments(documents);
  const topDocuments = [...documents].sort((a, b) => clampPercentage(b.progress) - clampPercentage(a.progress)).slice(0, 4);
  const focusDocument = documents.find((document) => clampPercentage(document.progress) > 0 && clampPercentage(document.progress) < 100) || documents[0];
  const focusProgress = clampPercentage(focusDocument?.progress);
  const userName = user?.username || user?.name || 'oumaima';

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-[24px] border border-rose-100 bg-white p-8 text-center shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <p className="text-lg font-black text-slate-950">Progress could not load</p>
        <p className="mt-2 text-sm font-medium text-slate-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative min-h-[190px] overflow-hidden rounded-[24px] border border-violet-100 bg-[linear-gradient(110deg,#f2f0ff_0%,#f9f6ff_48%,#ffeaf7_100%)] p-7 shadow-[0_20px_60px_rgba(124,58,237,0.10)] sm:p-10"
        >
          <div className="relative z-10 max-w-[560px]">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/70 px-4 py-1.5 text-xs font-black uppercase tracking-wide text-violet-700 shadow-sm">
              <Sparkles className="h-4 w-4 fill-violet-600 text-violet-600" />
              Progress Hub
            </div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
              Hello, {userName} <span aria-hidden="true">👋</span>
            </h1>
            <p className="mt-3 max-w-xl text-base font-medium leading-7 text-slate-600">
              Your real study activity, redesigned with stronger visuals, motion, and focus.
            </p>
          </div>

          <div className="absolute right-8 top-8 hidden h-36 w-64 lg:block">
            <div className="absolute right-20 top-7 h-24 w-36 -rotate-8 rounded-[18px] bg-[linear-gradient(135deg,#1598f7,#b454ff)] p-4 shadow-[0_22px_45px_rgba(80,70,229,0.22)]">
              <div className="mb-3 h-3 w-20 rounded-full bg-white/65" />
              <div className="space-y-2">
                <div className="h-3 w-24 rounded-full bg-white/45" />
                <div className="h-3 w-28 rounded-full bg-white/45" />
                <div className="h-3 w-20 rounded-full bg-white/45" />
              </div>
            </div>
            <div className="absolute right-0 top-2 h-28 w-24 rotate-12 rounded-[18px] bg-[linear-gradient(145deg,#e856f3,#8d48ff)] p-4 shadow-[0_22px_45px_rgba(168,85,247,0.28)]">
              <div className="flex h-full items-end gap-2">
                <div className="h-10 w-4 rounded-full bg-amber-300" />
                <div className="h-16 w-4 rounded-full bg-[#7dd3fc]" />
                <div className="h-12 w-4 rounded-full bg-[#34d399]" />
              </div>
            </div>
            <div className="absolute right-24 top-0 h-16 w-16 rounded-[18px] bg-[#f472b6] opacity-80" />
          </div>
        </motion.section>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]"
        >
          <div className="mb-7 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <Target className="h-5 w-5" strokeWidth={2.4} />
            </div>
            <h2 className="text-base font-black text-slate-950">Today's Focus</h2>
          </div>
          <p className="text-lg font-black text-slate-950">{focusDocument ? getDocumentName(focusDocument) : 'Start your first document'}</p>
          <div className="mt-5 flex items-center gap-4">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#7c3aed,#4f46e5)]" style={{ width: `${focusProgress}%` }} />
            </div>
            <span className="w-11 text-right text-sm font-black text-slate-600">{focusProgress}%</span>
          </div>
          <p className="mt-3 text-sm font-medium text-slate-500">Progress: {focusProgress}% completed</p>
        </motion.aside>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <StatTile
          accent={{
            shell: 'border-violet-100 bg-[linear-gradient(105deg,#f5f0ff,#f0eaff)]',
            icon: 'border-violet-100 text-violet-600',
            ghost: 'bg-violet-200',
            button: 'bg-violet-100 text-violet-700',
          }}
          icon={FileText}
          label="Documents"
          value={overview.totalDocuments ?? documents.length}
          sublabel={`${completedDocuments} fully completed`}
        />
        <StatTile
          accent={{
            shell: 'border-emerald-100 bg-[linear-gradient(105deg,#ecfff7,#dffbf0)]',
            icon: 'border-emerald-100 text-emerald-600',
            ghost: 'bg-emerald-200',
            button: 'bg-emerald-100 text-emerald-700',
          }}
          icon={CheckCircle2}
          label="Completed Quizzes"
          value={overview.completedQuizzes ?? 0}
          sublabel={`${overview.totalQuizzes ?? 0} total quizzes`}
        />
        <StatTile
          accent={{
            shell: 'border-orange-100 bg-[linear-gradient(105deg,#fff4df,#fff0dc)]',
            icon: 'border-orange-100 text-orange-500',
            ghost: 'bg-orange-200',
            button: 'bg-orange-100 text-orange-600',
          }}
          icon={Layers3}
          label="Flashcards Understood"
          value={overview.understoodFlashcards ?? 0}
          sublabel={`${overview.totalFlashcards ?? 0} cards generated`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-7">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-950">Overall Progress</h2>
              <p className="mt-1 text-sm font-medium text-slate-500">Based on your actual level completion across all documents.</p>
            </div>
            <span className="rounded-full bg-violet-50 px-4 py-2 text-xs font-black text-violet-600">
              {documents.length} tracked documents
            </span>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div className="flex justify-center">
              <div
                className="grid h-44 w-44 place-items-center rounded-full"
                style={{
                  background: `conic-gradient(#a855f7 ${averageProgress * 3.6}deg, #ede9fe 0deg)`,
                }}
              >
                <div className="grid h-32 w-32 place-items-center rounded-full bg-white shadow-inner">
                  <div className="text-center">
                    <p className="text-5xl font-black tracking-tight text-slate-950">{averageProgress}%</p>
                    <p className="mt-1 text-sm font-medium text-slate-500">Average progress</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-[230px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="progressFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#a855f7" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#a855f7" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#e8edf7" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(value) => `${value}%`} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    cursor={{ stroke: '#a855f7', strokeWidth: 1 }}
                    contentStyle={{ border: '1px solid #ede9fe', borderRadius: 14, boxShadow: '0 16px 40px rgba(15,23,42,0.08)' }}
                    formatter={(value) => [`${value}%`, 'Progress']}
                    labelFormatter={(_, items) => items?.[0]?.payload?.fullLabel || ''}
                  />
                  <Area type="monotone" dataKey="progress" stroke="#9333ea" strokeWidth={4} fill="url(#progressFill)" dot={{ r: 5, strokeWidth: 3, stroke: '#9333ea', fill: '#fff' }} activeDot={{ r: 7 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <aside className="rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
          <div className="mb-7 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#a855f7,#4f46e5)] text-white">
                <BadgeCheck className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-black text-slate-950">Quick Summary</h2>
            </div>
            <Link to="/documents" className="inline-flex items-center gap-1 text-sm font-black text-violet-600">
              Open library <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-5">
            <SummaryRow icon={Flame} label="Study streak" value={`${overview.studyStreak ?? 0} days`} color="text-orange-500" />
            <SummaryRow icon={TrendingUp} label="Average progress" value={`${averageProgress}%`} />
            <SummaryRow icon={Zap} label="Self evaluation" value={`${overview.selfEvaluationPercentage ?? 0}%`} color="text-blue-600" />
            <SummaryRow icon={Library} label="Flashcard sets" value={overview.totalFlashcardSets ?? 0} />
          </div>
        </aside>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <section className="rounded-[24px] border border-slate-100 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-950">Document Progress</h2>
              <p className="mt-1 text-sm font-medium text-slate-500">Each bar reflects the real completion percentage of that learning path.</p>
            </div>
            <Link to="/documents" className="hidden text-sm font-black text-violet-600 sm:inline">
              View all documents
            </Link>
          </div>

          {documents.length === 0 ? (
            <div className="grid min-h-[180px] place-items-center rounded-[20px] border border-dashed border-violet-100 bg-violet-50/50 text-center">
              <div>
                <p className="text-lg font-black text-slate-950">No progress yet</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Start studying documents to see your progress here.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {documents.map((document, index) => {
                const progress = clampPercentage(document.progress);
                return (
                  <div
                    key={document.documentId || document._id || index}
                    className="rounded-[20px] border border-violet-100 bg-[linear-gradient(90deg,#faf7ff,#fff)] p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#c026d3,#4f46e5)] text-white shadow-lg shadow-violet-500/20">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-black text-slate-950">{getDocumentName(document)}</h3>
                          <p className="mt-1 truncate text-xs font-medium text-slate-500">
                            {document.currentStageLabel ? `${document.currentLevelLabel} level - ${document.currentStageLabel}` : 'Learning progress overview'}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="rounded-full bg-white px-4 py-2 text-xs font-black text-violet-600 shadow-sm">{progress}% done</span>
                        <Link
                          to={`/documents/${document.documentId}`}
                          className="inline-flex h-10 items-center gap-2 rounded-xl bg-[linear-gradient(90deg,#a855f7,#4f46e5)] px-4 text-sm font-black text-white shadow-lg shadow-violet-500/20"
                        >
                          Continue <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-violet-100">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#a855f7,#4f46e5)]" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="rounded-[24px] border border-slate-100 bg-white p-7 shadow-[0_20px_60px_rgba(15,23,42,0.06)]">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#a855f7,#4f46e5)] text-white">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-black text-slate-950">Top Documents</h2>
            </div>
            <span className="text-sm font-black text-violet-600">All progress</span>
          </div>

          <div className="space-y-5">
            {(topDocuments.length ? topDocuments : documents).slice(0, 4).map((document, index) => {
              const progress = clampPercentage(document.progress);
              return (
                <div key={document.documentId || document._id || index} className="flex items-start gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3">
                      <p className="min-w-0 flex-1 truncate text-sm font-black text-slate-950">{shortenTitle(getDocumentName(document), 24)}</p>
                      <span className="text-xs font-black text-violet-600">{progress}%</span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-slate-500">
                      {document.flashcardsReviewed ?? 0} flashcards understood
                    </p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-[linear-gradient(90deg,#a855f7,#4f46e5)]" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ProgressPage;
