import React, { useEffect, useState } from 'react';
import { Shield, Users, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';

const statsConfig = [
  { key: 'totalUsers', label: 'Total Users', icon: Users, gradient: 'from-sky-500 to-cyan-500' },
  { key: 'totalAdmins', label: 'Admins', icon: Shield, gradient: 'from-amber-500 to-orange-500' },
  { key: 'totalDocuments', label: 'Documents', icon: FileText, gradient: 'from-indigo-500 to-blue-500' },
];

const getChartPoints = (data, width, height, padding) => {
  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  return data.map((item, index) => ({
    ...item,
    x: padding + (data.length === 1 ? usableWidth / 2 : (index / (data.length - 1)) * usableWidth),
    y: height - padding - (item.value / maxValue) * usableHeight,
  }));
};

const buildLinePath = (points) => {
  if (!points.length) {
    return '';
  }

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  return points.reduce((path, point, index) => {
    if (index === 0) {
      return `M ${point.x} ${point.y}`;
    }

    const previousPoint = points[index - 1];
    const controlOffset = (point.x - previousPoint.x) / 2;

    return `${path} C ${previousPoint.x + controlOffset} ${previousPoint.y}, ${point.x - controlOffset} ${point.y}, ${point.x} ${point.y}`;
  }, '');
};

const buildAreaPath = (points, height, padding) => {
  const linePath = buildLinePath(points);

  if (!linePath) {
    return '';
  }

  const startX = points[0].x;
  const endX = points[points.length - 1].x;
  const baselineY = height - padding;

  return `${linePath} L ${endX} ${baselineY} L ${startX} ${baselineY} Z`;
};

const AdminPage = () => {
  const [overview, setOverview] = useState(null);
  const [userTimeline, setUserTimeline] = useState({ daily: [], monthly: [] });
  const [loading, setLoading] = useState(true);
  const [chartRange, setChartRange] = useState('monthly');

  const loadAdminData = async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    try {
      const overviewResponse = await adminService.getOverview();

      setOverview(overviewResponse.data.overview);
      setUserTimeline(overviewResponse.data.userTimeline || { daily: [], monthly: [] });
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to load admin data.');
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  if (loading) {
    return <Spinner />;
  }

  const selectedTimeline = chartRange === 'monthly' ? userTimeline.monthly : userTimeline.daily;
  const maxTimelineValue = Math.max(...selectedTimeline.map((item) => item.value), 1);
  const lineChartWidth = 760;
  const lineChartHeight = 260;
  const lineChartPadding = 34;
  const chartPoints = getChartPoints(selectedTimeline, lineChartWidth, lineChartHeight, lineChartPadding);
  const linePath = buildLinePath(chartPoints);
  const areaPath = buildAreaPath(chartPoints, lineChartHeight, lineChartPadding);
  const peakPoint = chartPoints.reduce((highest, point) => (point.value > (highest?.value ?? -1) ? point : highest), chartPoints[0] || null);

  return (
    <div className="relative space-y-8 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.14),transparent_24%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(244,114,182,0.10),transparent_26%),linear-gradient(180deg,#f7fbfa_0%,#f3fbff_52%,#fffaf6_100%)]" />
      <div className="animate-float-gentle pointer-events-none absolute -left-20 top-0 -z-10 h-72 w-72 rounded-full bg-indigo-300/30 blur-[100px]" />
      <div className="animate-float-gentle-delayed pointer-events-none absolute right-0 top-24 -z-10 h-72 w-72 rounded-full bg-sky-300/20 blur-[100px]" />
      <div className="animate-pulse-soft pointer-events-none absolute -right-12 bottom-0 -z-10 h-64 w-64 rounded-full bg-amber-200/20 blur-[90px]" />

      <section className="animate-fade-up relative overflow-hidden rounded-[30px] border border-[#edf0ff] bg-[linear-gradient(135deg,#ffffff_0%,#f8f9ff_58%,#eef3ff_100%)] px-7 py-7 shadow-[0_18px_50px_rgba(31,41,55,0.05)]">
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
          <h1 className="text-[3rem] font-semibold leading-none tracking-[-0.05em] text-slate-950">Dashboard</h1>
          <p className="mt-3 text-[1.05rem] text-slate-500">
            Track platform growth, user activity, and key metrics in one place.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statsConfig.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.key}
              className="animate-fade-up group relative overflow-hidden rounded-[1.6rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(250,252,255,0.94))] p-5 shadow-lg shadow-indigo-100/35 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-indigo-200/35"
              style={{ animationDelay: `${index * 0.08}s` }}
            >
              <div className={`absolute right-3 top-3 h-16 w-16 rounded-full bg-gradient-to-br ${stat.gradient} opacity-20 blur-2xl`} />
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-white/90 to-transparent opacity-70" />
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{stat.label}</span>
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${stat.gradient} text-white shadow-lg transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-6 text-3xl font-semibold text-slate-900">{overview?.[stat.key] ?? 0}</p>
            </div>
          );
        })}
      </section>

      <section className="animate-fade-up rounded-3xl border border-cyan-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(240,253,250,0.9),rgba(239,246,255,0.95))] p-6 shadow-xl shadow-cyan-100/30 backdrop-blur-xl" style={{ animationDelay: '0.12s' }}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Platform User Statistics</h2>
            <p className="text-sm text-slate-500">Track platform user growth by day or by month with a simple trend view.</p>
          </div>
          <div className="inline-flex rounded-full border border-slate-200/80 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setChartRange('daily')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${chartRange === 'daily' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}
            >
              By Day
            </button>
            <button
              type="button"
              onClick={() => setChartRange('monthly')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${chartRange === 'monthly' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}
            >
              By Month
            </button>
          </div>
        </div>

        <div>
          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-sky-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(239,246,255,0.92))] px-4 py-3 shadow-sm shadow-sky-100/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Total users</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{overview?.totalUsers ?? 0}</p>
            </div>
            <div className="rounded-2xl border border-amber-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(255,247,237,0.94))] px-4 py-3 shadow-sm shadow-amber-100/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Admins</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{overview?.totalAdmins ?? 0}</p>
            </div>
            <div className="rounded-2xl border border-indigo-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(236,253,245,0.94))] px-4 py-3 shadow-sm shadow-indigo-100/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Documents</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{overview?.totalDocuments ?? 0}</p>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-violet-100/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(250,249,255,0.96),rgba(243,242,255,0.92))] p-5 shadow-sm shadow-violet-100/25">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">User Growth Trend</p>
                <p className="text-xs text-slate-500">{chartRange === 'monthly' ? 'New users in the last 6 months' : 'New users in the last 7 days'}</p>
              </div>
              <div className="rounded-[18px] border border-violet-100 bg-[linear-gradient(180deg,#ffffff_0%,#f8f6ff_100%)] px-4 py-3 text-right shadow-sm shadow-violet-100/20">
                <p className="text-[11px] font-medium text-slate-500">Peak Value</p>
                <p className="mt-1 text-4xl font-semibold leading-none text-slate-950">{peakPoint?.value ?? 0}</p>
                <p className="mt-1 text-sm font-semibold text-violet-500">in {peakPoint?.label ?? '-'}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <svg viewBox={`0 0 ${lineChartWidth} ${lineChartHeight}`} className="h-[260px] w-full">
                  <defs>
                    <linearGradient id="adminTrendArea" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.22" />
                      <stop offset="70%" stopColor="#a78bfa" stopOpacity="0.10" />
                      <stop offset="100%" stopColor="#ddd6fe" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[0, 1, 2, 3, 4].map((step) => {
                    const y = lineChartPadding + ((lineChartHeight - lineChartPadding * 2) / 4) * step;
                    return (
                      <g key={step}>
                        <line
                          x1={lineChartPadding}
                          y1={y}
                          x2={lineChartWidth - lineChartPadding}
                          y2={y}
                          stroke="#e9ddff"
                          strokeDasharray="4 6"
                        />
                        <text x={lineChartPadding - 12} y={y + 4} textAnchor="end" fontSize="12" fill="#94a3b8">
                          {Math.round(maxTimelineValue - (maxTimelineValue / 4) * step)}
                        </text>
                      </g>
                    );
                  })}

                  <path d={areaPath} fill="url(#adminTrendArea)" />
                  <path d={linePath} fill="none" stroke="#5b4cf6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

                  {chartPoints.map((point) => {
                    return (
                      <g key={`${chartRange}-${point.fullLabel}`}>
                        <circle cx={point.x} cy={point.y} r="5.5" fill="#6d5df6" />
                        <circle cx={point.x} cy={point.y} r="8.5" fill="rgba(109,93,246,0.18)" />
                        <text x={point.x} y={point.y - 12} textAnchor="middle" fontSize="12" fill="#334155" fontWeight="600">
                          {point.value}
                        </text>
                        <text x={point.x} y={lineChartHeight - 6} textAnchor="middle" fontSize="12" fill="#64748b">
                          {point.label}
                        </text>
                      </g>
                    );
                  })}

                  {peakPoint ? (
                    <g>
                      <circle cx={peakPoint.x} cy={peakPoint.y} r="7" fill="#a78bfa" stroke="#5b4cf6" strokeWidth="3" />
                      <circle cx={peakPoint.x} cy={peakPoint.y} r="15" fill="rgba(167,139,250,0.22)" />
                      <g transform={`translate(${Math.max(peakPoint.x - 24, lineChartPadding)}, ${Math.max(peakPoint.y - 48, 12)})`}>
                        <rect x="0" y="0" rx="10" ry="10" width="52" height="22" fill="#6d4df6" />
                        <text x="26" y="15" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
                          Peak: {peakPoint.value}
                        </text>
                      </g>
                    </g>
                  ) : null}
                </svg>
              </div>
            </div>
          </div>

        </div>
      </section>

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

        @keyframes pulse-soft {
          0%, 100% { opacity: 0.65; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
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

        .animate-pulse-soft {
          animation: pulse-soft 8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default AdminPage;
