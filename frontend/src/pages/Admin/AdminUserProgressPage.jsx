import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  BrainCircuit,
  ChartNoAxesColumn,
  FileText,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';
import Button from '../../components/common/Button';

const clampPercentage = (value) => Math.max(0, Math.min(Number(value) || 0, 100));

const getUserInitials = (username = '') =>
  username
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

const formatDate = (value) => {
  if (!value) {
    return 'No date available';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return 'No date available';
  }

  return parsed.toLocaleDateString();
};

const buildLinePath = (points, width, height, padding) => {
  if (!points.length) {
    return '';
  }

  const maxValue = Math.max(...points.map((point) => point.value), 100);
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;

  return points
    .map((point, index) => {
      const x = padding + (points.length === 1 ? innerWidth / 2 : (index / (points.length - 1)) * innerWidth);
      const y = height - padding - (point.value / maxValue) * innerHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
};

const buildAreaPath = (points, width, height, padding) => {
  const linePath = buildLinePath(points, width, height, padding);

  if (!linePath) {
    return '';
  }

  const innerWidth = width - padding * 2;
  const startX = padding;
  const endX = padding + (points.length === 1 ? innerWidth / 2 : innerWidth);
  const baselineY = height - padding;

  return `${linePath} L ${endX} ${baselineY} L ${startX} ${baselineY} Z`;
};

const describeScore = (value) => {
  if (value >= 80) {
    return 'Excellent';
  }

  if (value >= 60) {
    return 'Good';
  }

  if (value >= 40) {
    return 'Needs work';
  }

  return 'Low';
};

const getScoreAccent = (value) => {
  if (value >= 80) {
    return {
      badge: 'bg-emerald-500/15 text-emerald-200',
      rail: 'from-emerald-400 via-teal-300 to-cyan-300',
    };
  }

  if (value >= 60) {
    return {
      badge: 'bg-cyan-500/15 text-cyan-100',
      rail: 'from-cyan-400 via-sky-300 to-blue-300',
    };
  }

  if (value >= 40) {
    return {
      badge: 'bg-amber-500/15 text-amber-100',
      rail: 'from-amber-400 via-orange-300 to-yellow-300',
    };
  }

  return {
    badge: 'bg-rose-500/15 text-rose-100',
    rail: 'from-rose-400 via-orange-300 to-amber-300',
  };
};

const AdminUserProgressPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [userDetails, setUserDetails] = useState(null);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await adminService.getUserDetails(id);
        setUserDetails(response.data);
      } catch (error) {
        toast.error(error?.error || error?.message || 'Failed to load user progress.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id]);

  const quizChart = useMemo(() => {
    const points = userDetails?.learning?.charts?.quizTrend || [];
    const width = 640;
    const height = 250;
    const padding = 32;
    const maxValue = Math.max(...points.map((point) => point.value), 100);

    return {
      width,
      height,
      padding,
      maxValue,
      path: buildLinePath(points, width, height, padding),
      areaPath: buildAreaPath(points, width, height, padding),
      points,
    };
  }, [userDetails]);

  const flashcardChart = useMemo(() => {
    const items = userDetails?.learning?.charts?.flashcardBreakdown || [];
    const total = Math.max(items.reduce((sum, item) => sum + item.value, 0), 1);
    let start = 0;

    const segments = items.map((item) => {
      const portion = item.value / total;
      const degrees = portion * 360;
      const segment = { ...item, start, end: start + degrees };
      start += degrees;
      return segment;
    });

    return { items, segments, total };
  }, [userDetails]);

  if (loading) {
    return <Spinner />;
  }

  const detailsUser = userDetails?.user;
  const detailsLearning = userDetails?.learning;

  if (!detailsUser || !detailsLearning) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl shadow-slate-200/40">
        <p className="text-sm text-slate-500">User details could not be loaded.</p>
      </div>
    );
  }

  const masteryScore = detailsLearning.overview.masteryScore ?? 0;
  const averageScore = detailsLearning.overview.averageScore ?? 0;
  const selfEvaluation = detailsLearning.overview.selfEvaluationPercentage ?? 0;
  const masteryAccent = getScoreAccent(masteryScore);
  const averageAccent = getScoreAccent(averageScore);
  const selfEvaluationAccent = getScoreAccent(selfEvaluation);
  const latestQuizScore = quizChart.points[quizChart.points.length - 1]?.value ?? 0;
  const bestQuizScore = Math.max(...quizChart.points.map((point) => point.value), 0);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-[2rem] border border-slate-200/70 bg-[linear-gradient(135deg,rgba(15,23,42,1),rgba(17,24,39,0.98),rgba(13,148,136,0.92))] p-7 text-white shadow-2xl shadow-slate-300/30">
        <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            {detailsUser.profileImage ? (
              <img src={detailsUser.profileImage} alt={detailsUser.username} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/10" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-xl font-semibold">
                {getUserInitials(detailsUser.username)}
              </div>
            )}

            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-200">
                <Sparkles className="h-3.5 w-3.5" />
                Progress Overview
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight">{detailsUser.username}</h1>
              <p className="mt-2 max-w-2xl text-sm text-slate-300">
                Progress summary based on quiz completion, flashcard confidence, and learning activity.
              </p>
            </div>
          </div>

          <Button variant="outline" onClick={() => navigate('/admin')} className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/30">
            <ArrowLeft className="h-4 w-4" />
            Back To Admin
          </Button>
        </div>

        <div className="relative mt-7 grid gap-4 md:grid-cols-3">
          <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-200">
                <Target className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Mastery Score</span>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${masteryAccent.badge}`}>
                {describeScore(masteryScore)}
              </span>
            </div>
            <p className="mt-4 text-4xl font-semibold">{masteryScore}%</p>
            <p className="mt-2 text-sm text-slate-300">Overall learning level based on quizzes and flashcards.</p>
            <div className="mt-5">
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${masteryAccent.rail}`}
                  style={{ width: `${clampPercentage(masteryScore)}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-slate-400">
                <span>0</span>
                <span>Target 100</span>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-cyan-200">
                <BrainCircuit className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Quiz Average</span>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${averageAccent.badge}`}>
                Stable
              </span>
            </div>
            <p className="mt-4 text-4xl font-semibold">{averageScore}%</p>
            <p className="mt-2 text-sm text-slate-300">{detailsLearning.overview.completedQuizzes} completed quizzes</p>
            <div className="mt-5">
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${averageAccent.rail}`}
                  style={{ width: `${clampPercentage(averageScore)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
                <span>Recent performance</span>
                <span>{Math.max(quizChart.points.length, detailsLearning.overview.completedQuizzes)} tracked</span>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-200">
                <BookOpen className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">Flashcard Confidence</span>
              </div>
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${selfEvaluationAccent.badge}`}>
                Self review
              </span>
            </div>
            <p className="mt-4 text-4xl font-semibold">{selfEvaluation}%</p>
            <p className="mt-2 text-sm text-slate-300">{detailsLearning.overview.selfEvaluatedFlashcards} reviewed cards</p>
            <div className="mt-5">
              <div className="h-2 rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${selfEvaluationAccent.rail}`}
                  style={{ width: `${clampPercentage(selfEvaluation)}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
                <span>Confidence level</span>
                <span>{detailsLearning.overview.totalFlashcards} total cards</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-xl shadow-slate-200/40">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">Quiz Performance</p>
              <h2 className="mt-2 flex items-center gap-2 text-2xl font-semibold tracking-tight text-slate-900">
                <ChartNoAxesColumn className="h-6 w-6 text-emerald-600" />
                Score evolution
              </h2>
            </div>
            <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              Last {quizChart.points.length || 0} quizzes
            </div>
          </div>

          {quizChart.points.length > 0 ? (
            <div className="rounded-[1.75rem] border border-slate-200/80 bg-[linear-gradient(180deg,#fcfffe_0%,#f8fafc_100%)] p-4">
              <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-emerald-100 bg-white/90 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Current</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{latestQuizScore}%</p>
                </div>
                <div className="rounded-2xl border border-cyan-100 bg-white/90 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Average</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{averageScore}%</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/90 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Best score</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{bestQuizScore}%</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="min-w-[620px]">
                  <svg viewBox={`0 0 ${quizChart.width} ${quizChart.height}`} className="h-[250px] w-full">
                    <defs>
                      <linearGradient id="quizLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="100%" stopColor="#06b6d4" />
                      </linearGradient>
                      <linearGradient id="quizAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>

                    {quizChart.points.map((point, index) => {
                      const innerWidth = quizChart.width - quizChart.padding * 2;
                      const x = quizChart.padding + (quizChart.points.length === 1 ? innerWidth / 2 : (index / (quizChart.points.length - 1)) * innerWidth);

                      return (
                        <line
                          key={`vertical-grid-${point.fullLabel}-${index}`}
                          x1={x}
                          y1={quizChart.padding}
                          x2={x}
                          y2={quizChart.height - quizChart.padding}
                          stroke="#eef2f7"
                          strokeDasharray="3 7"
                        />
                      );
                    })}

                    {[0, 25, 50, 75, 100].map((tick) => {
                      const y = quizChart.height - quizChart.padding - (tick / quizChart.maxValue) * (quizChart.height - quizChart.padding * 2);
                      return (
                        <g key={tick}>
                          <line x1={quizChart.padding} y1={y} x2={quizChart.width - quizChart.padding} y2={y} stroke="#e2e8f0" strokeDasharray="4 6" />
                          <text x="6" y={y + 4} fontSize="12" fill="#94a3b8">{tick}%</text>
                        </g>
                      );
                    })}

                    <path d={quizChart.areaPath} fill="url(#quizAreaGradient)" />
                    <path d={quizChart.path} fill="none" stroke="url(#quizLineGradient)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

                    {quizChart.points.map((point, index) => {
                      const innerWidth = quizChart.width - quizChart.padding * 2;
                      const innerHeight = quizChart.height - quizChart.padding * 2;
                      const x = quizChart.padding + (quizChart.points.length === 1 ? innerWidth / 2 : (index / (quizChart.points.length - 1)) * innerWidth);
                      const y = quizChart.height - quizChart.padding - (point.value / quizChart.maxValue) * innerHeight;

                      return (
                        <g key={`${point.fullLabel}-${index}`}>
                          <circle cx={x} cy={y} r="7" fill="#ffffff" stroke="#10b981" strokeWidth="4" />
                          <circle cx={x} cy={y} r="14" fill="#10b981" fillOpacity="0.08" />
                          <text x={x} y={y - 18} textAnchor="middle" fontSize="12" fill="#0f172a" fontWeight="700">
                            {point.value}%
                          </text>
                          <text x={x} y={quizChart.height - 8} textAnchor="middle" fontSize="12" fill="#64748b">
                            {point.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center text-sm text-slate-500">
              No completed quiz yet to display a progression curve.
            </div>
          )}
        </div>

        <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-xl shadow-slate-200/40">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-600">Flashcards</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">Mastery distribution</h2>
          </div>

          <div className="flex flex-col items-center">
            <div
              className="relative h-52 w-52 rounded-full ring-1 ring-slate-200"
              style={{
                background: `conic-gradient(${flashcardChart.segments
                  .map((segment) => `${segment.color} ${segment.start}deg ${segment.end}deg`)
                  .join(', ')})`,
              }}
            >
              <div className="absolute inset-[18px] flex flex-col items-center justify-center rounded-full bg-white shadow-inner">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Cards</span>
                <span className="mt-2 text-4xl font-semibold text-slate-900">{detailsLearning.overview.totalFlashcards}</span>
                <span className="mt-1 text-xs text-slate-500">reviewed in total</span>
              </div>
            </div>

            <div className="mt-6 w-full space-y-3">
              {flashcardChart.items.map((item) => (
                <div key={item.label} className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-slate-50/70 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm font-medium text-slate-700">{item.label}</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-xl shadow-slate-200/40">
          <div className="mb-5 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            <h2 className="text-xl font-semibold text-slate-900">Quick progress read</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50 p-5">
              <p className="text-sm font-medium text-emerald-700">Flashcards understood</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-900">{detailsLearning.overview.understoodFlashcards}</p>
            </div>
            <div className="rounded-2xl bg-cyan-50 p-5">
              <p className="text-sm font-medium text-cyan-700">Reviewed flashcards</p>
              <p className="mt-3 text-3xl font-semibold text-cyan-900">{detailsLearning.overview.selfEvaluatedFlashcards}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-sm font-medium text-slate-600">Flashcard sets</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{detailsLearning.overview.totalFlashcardSets}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-5">
              <p className="text-sm font-medium text-amber-700">Documents uploaded</p>
              <p className="mt-3 text-3xl font-semibold text-amber-900">{detailsLearning.overview.totalDocuments}</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Mastery indicator</p>
                <p className="mt-1 text-sm text-slate-500">Blend of quiz average and flashcard confidence.</p>
              </div>
              <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-emerald-700 shadow-sm">
                {masteryScore}%
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div>
                <div className="h-3 overflow-hidden rounded-full bg-white shadow-inner ring-1 ring-slate-200/80">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#10b981,#06b6d4,#38bdf8)]"
                    style={{ width: `${clampPercentage(masteryScore)}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-slate-400">
                  <span>Developing</span>
                  <span>Advanced</span>
                  <span>Expert</span>
                </div>
              </div>

              <div className="rounded-2xl border border-white bg-white px-4 py-3 text-right shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Status</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{describeScore(masteryScore)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-xl shadow-slate-200/40">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-600" />
              <h2 className="text-xl font-semibold text-slate-900">User documents</h2>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {detailsLearning.documents.length} documents
            </div>
          </div>

          {detailsLearning.documents.length > 0 ? (
            <div className="space-y-3">
              {detailsLearning.documents.map((document) => (
                <div key={document.id} className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4">
                  <p className="font-semibold text-slate-900">{document.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{document.fileName}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>Status: {document.status}</span>
                    <span>Created: {formatDate(document.createdAt)}</span>
                    <span>Last access: {formatDate(document.lastAccessed)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-10 text-center text-sm text-slate-500">
              This user has not uploaded any document yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AdminUserProgressPage;
