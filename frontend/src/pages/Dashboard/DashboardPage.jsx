import React, { useState, useEffect } from 'react';
import Spinner from '../../components/common/Spinner';
import progressService from '../../services/progressService';
import toast from 'react-hot-toast';
import { FileText, BookOpen, BrainCircuit, TrendingUp, Clock, Sparkles } from 'lucide-react';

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
      <div className="min-h-screen flex items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/40">
        <div className="text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-lg shadow-emerald-100/70">
            <TrendingUp className="h-8 w-8 text-slate-400" />
          </div>
          <p className="text-sm text-slate-600">No dashboard data available.</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Documents',
      value: dashboardData.overview.totalDocuments,
      icon: FileText,
      gradient: 'from-emerald-500 to-teal-500',
      shadowColor: 'shadow-emerald-500/20',
    },
    {
      label: 'Total Flashcards',
      value: dashboardData.overview.totalFlashcards,
      icon: BookOpen,
      gradient: 'from-teal-500 to-cyan-500',
      shadowColor: 'shadow-teal-500/20',
    },
    {
      label: 'Total Quizzes',
      value: dashboardData.overview.totalQuizzes,
      icon: BrainCircuit,
      gradient: 'from-green-500 to-emerald-500',
      shadowColor: 'shadow-emerald-500/20',
    },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-50/40 via-white to-teal-50/30" />
      <div className="animate-float-gentle pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-emerald-200/25 blur-[90px]" />
      <div className="animate-float-gentle-delayed pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-teal-200/20 blur-[90px]" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mb-7 rounded-[1.75rem] border border-emerald-100/80 bg-white/80 px-6 py-6 shadow-xl shadow-emerald-100/30 backdrop-blur-xl animate-fade-up">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-100/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Study Overview
          </div>
          <h1 className="mb-2 text-2xl font-medium tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Track your learning progress and activity.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="group animate-fade-up relative rounded-2xl border border-emerald-100/70 bg-white/85 p-6 shadow-lg shadow-emerald-100/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-200/40"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className={`absolute right-3 top-3 h-16 w-16 rounded-full bg-gradient-to-br ${stat.gradient} opacity-10 blur-2xl`} />

              <div className="relative flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {stat.label}
                </span>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg ${stat.shadowColor} transition-transform duration-300 group-hover:scale-110`}>
                  <stat.icon className="h-5 w-5" strokeWidth={2.5} />
                </div>
              </div>

              <div className="mt-5 text-3xl font-semibold tracking-tight text-slate-900">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        <div className="animate-fade-up rounded-2xl border border-emerald-100/70 bg-white/85 p-8 shadow-xl shadow-emerald-100/35 backdrop-blur-xl" style={{ animationDelay: '0.18s' }}>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100">
              <Clock className="h-5 w-5 text-emerald-700" strokeWidth={2} />
            </div>
            <h3 className="text-xl font-medium tracking-tight text-slate-900">
              Recent Activity
            </h3>
          </div>

          {dashboardData.recentActivity &&
          (dashboardData.recentActivity.documents?.length > 0 || dashboardData.recentActivity.quizzes?.length > 0) ? (
            <div className="space-y-3">
              {[
                ...(dashboardData.recentActivity.documents || []).map((doc) => ({
                  id: doc._id,
                  description: doc.title,
                  timestamp: doc.lastaccessed || doc.createdAt,
                  link: `/documents/${doc._id}`,
                  type: 'document',
                })),
                ...(dashboardData.recentActivity.quizzes || []).map((quiz) => ({
                  id: quiz._id,
                  description: quiz.title,
                  timestamp: quiz.completedAt || quiz.createdAt,
                  link: quiz.completedAt ? `/quizzes/${quiz._id}/results` : `/quizzes/${quiz._id}`,
                  type: 'quiz',
                })),
              ]
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .map((activity, index) => (
                  <div
                    key={activity.id || index}
                    className="group flex items-center justify-between rounded-xl border border-emerald-100/60 bg-gradient-to-r from-white to-emerald-50/40 p-4 transition-all duration-200 hover:border-emerald-200/80 hover:bg-white hover:shadow-md hover:shadow-emerald-100/40"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${
                            activity.type === 'document'
                              ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                              : 'bg-gradient-to-r from-teal-400 to-cyan-500'
                          }`}
                        />
                        <p className="truncate text-sm font-medium text-slate-900">
                          {activity.type === 'document' ? 'Accessed Document: ' : 'Attempted Quiz: '}
                          <span className="font-normal text-slate-700">
                            {activity.description}
                          </span>
                        </p>
                      </div>
                      <p className="pl-4 text-xs text-slate-500">
                        {formatActivityDate(activity.timestamp)}
                      </p>
                    </div>

                    {activity.link && (
                      <a
                        href={activity.link}
                        className="ml-4 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold text-emerald-600 transition-all duration-200 hover:bg-emerald-100/70 hover:text-emerald-700"
                      >
                        View
                      </a>
                    )}
                  </div>
                ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-100 to-teal-100">
                <Clock className="h-8 w-8 text-emerald-600" />
              </div>
              <p className="text-sm text-slate-600">No recent activity found.</p>
              <p className="mt-1 text-xs text-slate-500">Start learning to see your progress here.</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes float-gentle {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(6px); }
        }

        @keyframes float-gentle-delayed {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(10px) translateX(-6px); }
        }

        .animate-fade-up {
          animation: fade-up 0.5s ease-out forwards;
        }

        .animate-float-gentle {
          animation: float-gentle 8s ease-in-out infinite;
        }

        .animate-float-gentle-delayed {
          animation: float-gentle-delayed 10s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;
