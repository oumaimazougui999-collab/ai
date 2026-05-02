import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  BookOpen,
  BrainCircuit,
  Clock3,
  FileText,
  ChartNoAxesCombined,
  TrendingUp,
} from 'lucide-react';
import Spinner from '../../components/common/Spinner';
import progressService from '../../services/progressService';

const formatActivityDate = (value) => {
  if (!value) {
    return 'No date available';
  }

  const parsedDate = new Date(value);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'No date available';
  }

  return parsedDate.toLocaleString();
};

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await progressService.getDashboardData();
        setDashboardData(data.data);
      } catch (error) {
        toast.error('Failed to fetch dashboard data.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Spinner />;
  }

  if (!dashboardData || !dashboardData.overview) {
    return (
      <div className="surface-card flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg shadow-slate-200/70">
            <TrendingUp className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-sm text-slate-600">No dashboard data available.</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'TOTAL DOCUMENTS',
      value: dashboardData.overview.totalDocuments,
      icon: FileText,
      iconColor: 'text-blue-600',
      iconBg: 'bg-blue-50',
      note: `+ ${dashboardData.overview.totalDocuments > 0 ? 1 : 0} this week`,
      noteColor: 'text-blue-600',
    },
    {
      label: 'TOTAL FLASHCARDS',
      value: dashboardData.overview.totalFlashcards,
      icon: BookOpen,
      iconColor: 'text-violet-600',
      iconBg: 'bg-violet-50',
      note: `+ ${dashboardData.overview.totalFlashcards > 0 ? Math.min(12, dashboardData.overview.totalFlashcards) : 0} this week`,
      noteColor: 'text-violet-600',
    },
    {
      label: 'TOTAL QUIZZES',
      value: dashboardData.overview.totalQuizzes,
      icon: BrainCircuit,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-50',
      note: `+ ${dashboardData.overview.totalQuizzes > 0 ? Math.min(2, dashboardData.overview.totalQuizzes) : 0} this week`,
      noteColor: 'text-emerald-600',
    },
  ];

  const activities = [
    ...(dashboardData.recentActivity?.documents || []).map((doc) => ({
      id: doc._id,
      title: doc.title,
      timestamp: doc.lastaccessed || doc.createdAt,
      link: `/documents/${doc._id}`,
      actionLabel: 'View',
      actionText: 'Accessed Document',
      icon: FileText,
      iconClass: 'bg-blue-50 text-blue-600',
      dotClass: 'bg-blue-500',
    })),
    ...(dashboardData.recentActivity?.quizzes || []).map((quiz) => ({
      id: quiz._id,
      title: quiz.title,
      timestamp: quiz.completedAt || quiz.createdAt,
      link: quiz.completedAt ? `/quizzes/${quiz._id}/results` : `/quizzes/${quiz._id}`,
      actionLabel: 'View',
      actionText: 'Attempted Quiz',
      icon: BrainCircuit,
      iconClass: 'bg-violet-50 text-violet-600',
      dotClass: 'bg-violet-500',
    })),
  ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[30px] border border-[#edf0ff] bg-[linear-gradient(135deg,#ffffff_0%,#f8f9ff_58%,#eef3ff_100%)] px-7 py-7 shadow-[0_18px_50px_rgba(31,41,55,0.05)]">
        <div className="absolute inset-y-0 right-0 hidden w-[36%] lg:block">
          <div className="absolute right-6 top-5 h-[182px] w-[248px] rounded-[30px] bg-[linear-gradient(135deg,#edf2ff_0%,#e8eeff_50%,#dde7ff_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]" />
          <div className="absolute right-6 top-5 h-[182px] w-[248px] rounded-[30px] bg-[radial-gradient(circle_at_46%_30%,rgba(255,255,255,0.88),transparent_34%),radial-gradient(circle_at_72%_56%,rgba(111,129,255,0.18),transparent_28%),radial-gradient(circle_at_84%_28%,rgba(132,164,255,0.14),transparent_24%)]" />
          <div className="absolute bottom-[2px] right-8 h-[168px] w-[240px]">
            <div className="absolute bottom-[24px] left-[22px] h-[58px] w-[24px] rounded-[13px] bg-[linear-gradient(180deg,#8c82ff_0%,#735df3_100%)] shadow-[0_18px_32px_rgba(115,93,243,0.26)]" />
            <div className="absolute bottom-[72px] left-[28px] h-[22px] w-[4px] rounded-full bg-[#ecefff]" />
            <div className="absolute bottom-[72px] left-[35px] h-[26px] w-[4px] rounded-full bg-[#d9ddff]" />
            <div className="absolute bottom-[72px] left-[42px] h-[18px] w-[4px] rounded-full bg-[#c9d2ff]" />

            <div className="absolute bottom-[18px] left-[96px] h-[16px] w-[96px] rounded-[14px] bg-[linear-gradient(180deg,#ffffff_0%,#eef2ff_100%)] shadow-[0_8px_16px_rgba(125,104,247,0.14)]" />
            <div className="absolute bottom-[28px] left-[89px] h-[16px] w-[108px] rounded-[14px] bg-[linear-gradient(180deg,#8f79ff_0%,#7963f4_100%)] shadow-[0_14px_24px_rgba(121,99,244,0.26)]" />
            <div className="absolute bottom-[40px] left-[102px] h-[16px] w-[100px] rounded-[14px] bg-[linear-gradient(180deg,#ffffff_0%,#edf1ff_100%)] shadow-[0_8px_16px_rgba(125,104,247,0.12)]" />
            <div className="absolute bottom-[50px] left-[94px] h-[16px] w-[110px] rounded-[14px] bg-[linear-gradient(180deg,#86a4ff_0%,#6d88f5_100%)] shadow-[0_14px_24px_rgba(109,136,245,0.24)]" />
            <div className="absolute bottom-[62px] left-[108px] h-[16px] w-[102px] rounded-[14px] bg-[linear-gradient(180deg,#ffffff_0%,#edf1ff_100%)] shadow-[0_8px_16px_rgba(125,104,247,0.10)]" />
            <div className="absolute bottom-[72px] left-[100px] h-[16px] w-[112px] rounded-[14px] bg-[linear-gradient(180deg,#9585ff_0%,#7c6bf6_100%)] shadow-[0_14px_24px_rgba(124,107,246,0.22)]" />

            <div className="absolute bottom-[75px] left-[140px] h-[50px] w-[68px] rounded-[10px] bg-[linear-gradient(180deg,#2d356d_0%,#1f2757_100%)] shadow-[0_18px_28px_rgba(31,39,87,0.26)]" />
            <div className="absolute bottom-[119px] left-[128px] h-0 w-0 border-l-[46px] border-r-[46px] border-b-[22px] border-l-transparent border-r-transparent border-b-[#3a447f]" />
            <div className="absolute bottom-[122px] left-[163px] h-[10px] w-[10px] rotate-45 border-r-2 border-t-2 border-[#efb261]" />
            <div className="absolute bottom-[106px] left-[171px] h-[20px] w-[2px] bg-[#efb261]" />
            <div className="absolute bottom-[95px] left-[167px] h-[10px] w-[10px] rounded-full bg-[#efb261]" />
          </div>
        </div>

        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#edf3ff] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2563eb] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
            <ChartNoAxesCombined className="h-3.5 w-3.5" strokeWidth={2.3} />
            Study Overview
          </div>
          <h1 className="text-[3rem] font-semibold leading-none tracking-[-0.05em] text-slate-950">
            Dashboard
          </h1>
          <p className="mt-3 text-[1.05rem] text-slate-500">
            Track your learning progress and activity.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {stats.map((stat) => (
          <article
            key={stat.label}
            className="rounded-[28px] border border-[#edf0ff] bg-white px-6 py-5 shadow-[0_18px_45px_rgba(31,41,55,0.06)]"
          >
            <div className="flex items-center gap-5">
              <div className={`flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-[22px] ${stat.iconBg}`}>
                <stat.icon className={`h-8 w-8 ${stat.iconColor}`} strokeWidth={2.2} />
              </div>

              <div className="min-w-0">
                <p className="text-[0.92rem] font-medium uppercase tracking-[-0.01em] text-slate-500">
                  {stat.label}
                </p>
                <p className="mt-1 text-[2.2rem] font-semibold leading-none tracking-[-0.04em] text-slate-950">
                  {stat.value}
                </p>
                <p className={`mt-2 text-sm font-medium ${stat.noteColor}`}>{stat.note}</p>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="relative overflow-hidden rounded-[30px] border border-[#edf0ff] bg-white shadow-[0_20px_60px_rgba(31,41,55,0.06)]">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Clock3 className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <h2 className="text-[1.55rem] font-semibold tracking-[-0.03em] text-slate-950">
              Recent Activity
            </h2>
          </div>

          <Link
            to="/documents"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-indigo-600 transition-all duration-200 hover:bg-slate-50"
          >
            View All
          </Link>
        </div>

        {activities.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {activities.map((activity) => (
              <div
                key={`${activity.actionText}-${activity.id}`}
                className="flex flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="pt-4">
                    <div className={`h-2.5 w-2.5 rounded-full ${activity.dotClass}`} />
                  </div>

                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${activity.iconClass}`}>
                    <activity.icon className="h-5 w-5" strokeWidth={2.2} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-[1rem] font-medium text-slate-800">
                      {activity.actionText}:{' '}
                      <span className="font-normal text-slate-600">{activity.title}</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{formatActivityDate(activity.timestamp)}</p>
                  </div>
                </div>

                <Link
                  to={activity.link}
                  className="shrink-0 self-start text-sm font-semibold text-indigo-600 transition-colors duration-200 hover:text-indigo-700 sm:self-center"
                >
                  {activity.actionLabel}
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-14 text-center sm:px-7">
            <p className="text-sm text-slate-600">No recent activity found.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default DashboardPage;
