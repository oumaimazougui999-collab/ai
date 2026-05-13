import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  FileText,
  Shield,
  Sparkles,
  UserCheck,
  UserCog,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';
import { useAuth } from '../../context/AuthContext';

const statsConfig = [
  {
    key: 'totalUsers',
    label: 'Total Users',
    detail: 'Registered accounts',
    icon: Users,
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    chartColor: '#8b5cf6',
    shadow: 'hover:shadow-[0_8px_30px_rgb(139,92,246,0.12)]',
  },
  {
    key: 'totalStudents',
    label: 'Students',
    detail: 'Learning members',
    icon: UserCheck,
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    chartColor: '#3b82f6',
    shadow: 'hover:shadow-[0_8px_30px_rgb(59,130,246,0.12)]',
  },
  {
    key: 'totalAdmins',
    label: 'Admins',
    detail: 'Platform operators',
    icon: Shield,
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    chartColor: '#f59e0b',
    shadow: 'hover:shadow-[0_8px_30px_rgb(245,158,11,0.12)]',
  },
  {
    key: 'totalDocuments',
    label: 'Documents',
    detail: 'Uploaded material',
    icon: FileText,
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    chartColor: '#10b981',
    shadow: 'hover:shadow-[0_8px_30px_rgb(16,185,129,0.12)]',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 24 },
  },
};

const formatDate = (value) => {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleDateString();
};

const MiniChart = ({ color }) => (
  <svg className="h-8 w-full" viewBox="0 0 100 30" preserveAspectRatio="none">
    <path
      d="M0,24 C18,18 29,8 47,14 C66,22 80,10 100,5"
      fill="none"
      stroke={color}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.5"
    />
  </svg>
);

const AdminPage = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [userTimeline, setUserTimeline] = useState({ daily: [], monthly: [] });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartRange, setChartRange] = useState('monthly');

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const overviewResponse = await adminService.getOverview();
        const data = overviewResponse.data || {};

        setOverview(data.overview || {});
        setUserTimeline(data.userTimeline || { daily: [], monthly: [] });
        setRecentUsers(data.recentUsers || []);
      } catch (error) {
        toast.error(error?.error || error?.message || 'Failed to load admin data.');
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, []);

  if (loading) {
    return <Spinner />;
  }

  const safeOverview = overview || {};
  const selectedTimeline = chartRange === 'monthly' ? userTimeline.monthly : userTimeline.daily;
  const peakPoint = selectedTimeline.reduce(
    (highest, point) => (point.value > (highest?.value ?? -1) ? point : highest),
    selectedTimeline[0] || null
  );
  const contentTotal = (safeOverview.totalDocuments || 0) + (safeOverview.totalFlashcardSets || 0) + (safeOverview.totalQuizzes || 0);
  const accountIssues = (safeOverview.suspendedUsers || 0) + (safeOverview.bannedUsers || 0);
  const activityData = contentTotal === 0
    ? [{ name: 'No Activity', value: 1, color: '#e2e8f0' }]
    : [
        { name: 'Documents', value: safeOverview.totalDocuments || 0, color: '#6366f1' },
        { name: 'Flashcards', value: safeOverview.totalFlashcardSets || 0, color: '#f59e0b' },
        { name: 'Quizzes', value: safeOverview.totalQuizzes || 0, color: '#10b981' },
      ].filter((item) => item.value > 0);

  return (
    <motion.div
      className="pb-10 font-sans"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div variants={itemVariants} className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-[2rem] font-bold text-slate-900">
            Good morning, {user?.username || 'Admin'}!
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <Shield className="h-5 w-5" />
            </span>
          </h1>
          <p className="mt-1 text-slate-500">Ready to monitor the learning platform?</p>
        </div>
        <Link
          to="/admin/users"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-colors hover:bg-indigo-700"
        >
          Manage users
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </motion.div>

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((stat) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.key}
              variants={itemVariants}
              whileHover={{ y: -5 }}
              className={`rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-shadow ${stat.shadow}`}
            >
              <div className="mb-4 flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-sm font-semibold text-slate-600">{stat.label}</span>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-slate-900">{safeOverview[stat.key] ?? 0}</span>
                <p className={`mt-1 text-xs font-semibold ${stat.iconColor}`}>{stat.detail}</p>
              </div>
              <MiniChart color={stat.chartColor} />
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="flex-1 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.div variants={itemVariants} className="group relative overflow-hidden rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="absolute right-8 top-0 h-12 w-8 origin-top rounded-b-md bg-indigo-500 transition-transform group-hover:scale-y-110" />
              <div className="mb-6 flex items-center gap-2">
                <Activity className="h-5 w-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900">Platform Health</h3>
              </div>

              <div className="mb-8 flex items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#1A1C29] shadow-lg">
                  <UserCog className="h-10 w-10 text-[#61DAFB]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="mb-2 truncate font-bold text-slate-900">Account moderation</h4>
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${Math.min(((safeOverview.totalUsers || 0) - accountIssues) / Math.max(safeOverview.totalUsers || 1, 1) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-600">{accountIssues} flagged</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Suspended and banned accounts</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500">Suspended</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{safeOverview.suspendedUsers || 0}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-slate-500">Banned</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">{safeOverview.bannedUsers || 0}</p>
                </div>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Recent Users</h3>
                    <p className="text-xs text-slate-500">Latest registrations</p>
                  </div>
                </div>
                <Link to="/admin/users" className="text-xs font-semibold text-indigo-600">
                  View all
                </Link>
              </div>

              {recentUsers.length > 0 ? (
                <div className="space-y-5">
                  {recentUsers.slice(0, 4).map((recentUser) => (
                    <div key={recentUser._id || recentUser.id || recentUser.email} className="flex gap-4">
                      <div className="w-[62px] shrink-0 pt-1 text-xs font-semibold text-slate-500">
                        {formatDate(recentUser.createdAt)}
                      </div>
                      <div className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${recentUser.role === 'admin' ? 'bg-amber-50 text-amber-600' : 'bg-violet-50 text-violet-600'}`}>
                        {recentUser.role === 'admin' ? <Shield className="h-4 w-4" /> : <Users className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-bold text-slate-900">{recentUser.username}</h4>
                        <p className="truncate text-xs text-slate-500">{recentUser.email}</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                        {recentUser.status || 'active'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-sm text-slate-500">No recent users yet.</div>
              )}
            </motion.div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.div variants={itemVariants} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="mb-6 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-50 text-indigo-600">
                    <BarChart3 className="h-4 w-4" />
                  </div>
                  <h3 className="font-bold text-slate-900">User Growth</h3>
                </div>
                <select
                  value={chartRange}
                  onChange={(event) => setChartRange(event.target.value)}
                  className="cursor-pointer border-none bg-transparent text-xs font-semibold text-slate-500 outline-none"
                >
                  <option value="monthly">Last 6 Months</option>
                  <option value="daily">Last 7 Days</option>
                </select>
              </div>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedTimeline} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="adminGrowthValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                    <Tooltip
                      contentStyle={{ border: 'none', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }}
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || ''}
                    />
                    <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} fill="url(#adminGrowthValue)" fillOpacity={1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <h3 className="mb-6 font-bold text-slate-900">Content Overview</h3>
              <div className="flex h-[220px] items-center justify-center gap-8">
                <div className="relative h-[140px] w-[140px]">
                  <PieChart width={140} height={140}>
                    <Pie
                      data={activityData}
                      cx="50%"
                      cy="50%"
                      dataKey="value"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {activityData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-slate-900">{contentTotal}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Items</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {activityData.map((item) => (
                    <div key={item.name} className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-sm font-medium text-slate-600">{item.name}</span>
                      </div>
                      <span className="ml-auto text-sm font-semibold text-slate-900">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="w-full shrink-0 space-y-6 xl:w-[320px]">
          <motion.div variants={itemVariants} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="mb-6 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-violet-600" />
              <h3 className="font-bold text-slate-900">Admin Insights</h3>
            </div>

            <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-indigo-100 to-violet-200 p-5">
              <div className="relative z-10">
                <p className="mb-1 text-xs font-semibold text-indigo-900/70">Platform summary</p>
                <h4 className="mb-2 text-sm font-bold leading-snug text-indigo-950">
                  {safeOverview.totalUsers || 0} users are managing {contentTotal} learning items.
                </h4>
                <Link
                  to="/admin/users"
                  className="mt-2 inline-block rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-500/30 transition-colors hover:bg-indigo-700"
                >
                  Review users
                </Link>
              </div>
              <div className="absolute bottom-[-20px] right-[-20px] opacity-80 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
                <Users className="h-28 w-28 text-violet-400/50" />
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Growth Peak</h3>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                {chartRange === 'monthly' ? 'Monthly' : 'Daily'}
              </span>
            </div>
            <div className="rounded-3xl bg-slate-50 p-5 text-center">
              <p className="text-5xl font-bold text-slate-900">{peakPoint?.value ?? 0}</p>
              <p className="mt-2 text-sm font-semibold text-indigo-600">{peakPoint?.fullLabel || 'No data yet'}</p>
              <p className="mt-1 text-xs text-slate-500">Highest new-user count in the selected range.</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="mb-5 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <h3 className="font-bold text-slate-900">Learning Assets</h3>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Documents', value: safeOverview.totalDocuments || 0, color: 'bg-blue-500' },
                { label: 'Flashcard sets', value: safeOverview.totalFlashcardSets || 0, color: 'bg-amber-500' },
                { label: 'Quizzes', value: safeOverview.totalQuizzes || 0, color: 'bg-emerald-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm font-semibold">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-slate-900">{item.value}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${contentTotal > 0 ? (item.value / contentTotal) * 100 : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdminPage;
