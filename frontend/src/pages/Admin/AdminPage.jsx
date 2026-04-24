import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, FileText, UserPlus, UserX, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const statsConfig = [
  { key: 'totalUsers', label: 'Total Users', icon: Users, gradient: 'from-sky-500 to-cyan-500' },
  { key: 'totalAdmins', label: 'Admins', icon: Shield, gradient: 'from-amber-500 to-orange-500' },
  { key: 'totalDocuments', label: 'Documents', icon: FileText, gradient: 'from-emerald-500 to-teal-500' },
];

const initialFormState = {
  username: '',
  email: '',
  password: '',
  role: 'student',
};

const statusBadgeClasses = {
  active: 'bg-emerald-100 text-emerald-700',
  suspended: 'bg-amber-100 text-amber-700',
  banned: 'bg-rose-100 text-rose-700',
};

const getUserInitials = (username = '') =>
  username
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

const buildLinePath = (data, width, height, padding) => {
  if (!data.length) {
    return '';
  }

  const maxValue = Math.max(...data.map((item) => item.value), 1);
  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;

  return data
    .map((item, index) => {
      const x = padding + (data.length === 1 ? usableWidth / 2 : (index / (data.length - 1)) * usableWidth);
      const y = height - padding - (item.value / maxValue) * usableHeight;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
};

const buildAreaPath = (data, width, height, padding) => {
  const linePath = buildLinePath(data, width, height, padding);

  if (!linePath) {
    return '';
  }

  const usableWidth = width - padding * 2;
  const startX = padding;
  const endX = padding + (data.length === 1 ? usableWidth / 2 : usableWidth);
  const baselineY = height - padding;

  return `${linePath} L ${endX} ${baselineY} L ${startX} ${baselineY} Z`;
};

const AdminPage = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [userTimeline, setUserTimeline] = useState({ daily: [], monthly: [] });
  const [loading, setLoading] = useState(true);
  const [formState, setFormState] = useState(initialFormState);
  const [creatingUser, setCreatingUser] = useState(false);
  const [actingUserId, setActingUserId] = useState(null);
  const [chartRange, setChartRange] = useState('daily');

  const loadAdminData = async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    try {
      const [overviewResponse, usersResponse] = await Promise.all([
        adminService.getOverview(),
        adminService.getUsers(),
      ]);

      setOverview(overviewResponse.data.overview);
      setUserTimeline(overviewResponse.data.userTimeline || { daily: [], monthly: [] });
      setUsers(usersResponse.data);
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

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormState((current) => ({ ...current, [name]: value }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();

    try {
      setCreatingUser(true);
      const response = await adminService.createUser(formState);
      setFormState(initialFormState);
      toast.success(response?.message || 'User created successfully.');
      await loadAdminData({ silent: true });
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to create user.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (userId, nextRole) => {
    try {
      setActingUserId(userId);
      const response = await adminService.updateUserRole(userId, nextRole);
      toast.success(response?.message || 'User role updated.');
      await loadAdminData({ silent: true });
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to update role.');
    } finally {
      setActingUserId(null);
    }
  };

  const handleStatusChange = async (userId, status) => {
    try {
      setActingUserId(userId);
      const response = await adminService.updateUserStatus(userId, status);
      toast.success(response?.message || 'User status updated.');
      await loadAdminData({ silent: true });
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to update status.');
    } finally {
      setActingUserId(null);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    const confirmed = window.confirm(`Delete ${targetUser.username}? This also removes their documents, quizzes, flashcards, and chat history.`);

    if (!confirmed) {
      return;
    }

    try {
      setActingUserId(targetUser.id);
      const response = await adminService.deleteUser(targetUser.id);
      toast.success(response?.message || 'User deleted.');
      await loadAdminData({ silent: true });
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to delete user.');
    } finally {
      setActingUserId(null);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  const selectedTimeline = chartRange === 'monthly' ? userTimeline.monthly : userTimeline.daily;
  const maxTimelineValue = Math.max(...selectedTimeline.map((item) => item.value), 1);
  const lineChartWidth = 760;
  const lineChartHeight = 260;
  const lineChartPadding = 28;
  const linePath = buildLinePath(selectedTimeline, lineChartWidth, lineChartHeight, lineChartPadding);
  const areaPath = buildAreaPath(selectedTimeline, lineChartWidth, lineChartHeight, lineChartPadding);

  return (
    <div className="relative space-y-8 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,rgba(16,185,129,0.14),transparent_24%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(244,114,182,0.10),transparent_26%),linear-gradient(180deg,#f7fbfa_0%,#f3fbff_52%,#fffaf6_100%)]" />
      <div className="animate-float-gentle pointer-events-none absolute -left-20 top-0 -z-10 h-72 w-72 rounded-full bg-emerald-300/30 blur-[100px]" />
      <div className="animate-float-gentle-delayed pointer-events-none absolute right-0 top-24 -z-10 h-72 w-72 rounded-full bg-sky-300/20 blur-[100px]" />
      <div className="animate-pulse-soft pointer-events-none absolute -right-12 bottom-0 -z-10 h-64 w-64 rounded-full bg-amber-200/20 blur-[90px]" />

      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-teal-100/90 bg-[linear-gradient(135deg,rgba(255,255,255,0.97),rgba(220,252,231,0.82),rgba(186,230,253,0.78),rgba(254,240,138,0.26))] p-8 text-slate-900 shadow-xl shadow-teal-100/50">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_0%,rgba(255,255,255,0.5)_35%,transparent_65%)] animate-sheen" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.12),transparent_58%)]" />
        <div className="pointer-events-none absolute -bottom-16 right-8 h-40 w-40 rounded-full bg-gradient-to-br from-emerald-300/35 to-cyan-300/25 blur-3xl" />
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Admin Center
            </div>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Manage platform access and activity</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-600">
              Create users, change roles, update account status, and inspect each user&apos;s study activity from one place.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-emerald-200/80 bg-white/75 px-4 py-3 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Active space</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">Control center</p>
              </div>
              <div className="rounded-2xl border border-sky-200/80 bg-white/70 px-4 py-3 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Live view</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">Users and trends</p>
              </div>
            </div>
          </div>
          <div className="animate-float-gentle rounded-[1.75rem] border border-white/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.95),rgba(236,253,245,0.92),rgba(224,242,254,0.9))] p-4 shadow-xl shadow-emerald-100/70 backdrop-blur">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-white shadow-lg shadow-emerald-300/40">
              <Shield className="h-8 w-8" />
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statsConfig.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.key}
              className="animate-fade-up group relative overflow-hidden rounded-[1.6rem] border border-white/90 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(250,252,255,0.94))] p-5 shadow-lg shadow-emerald-100/35 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-emerald-200/35"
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
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${chartRange === 'daily' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
            >
              By Day
            </button>
            <button
              type="button"
              onClick={() => setChartRange('monthly')}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${chartRange === 'monthly' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}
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
            <div className="rounded-2xl border border-emerald-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(236,253,245,0.94))] px-4 py-3 shadow-sm shadow-emerald-100/40">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Documents</p>
              <p className="mt-2 text-2xl font-semibold text-slate-900">{overview?.totalDocuments ?? 0}</p>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-cyan-100/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(236,254,255,0.9),rgba(240,253,250,0.85))] p-5 shadow-sm shadow-cyan-100/25">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">User Growth Trend</p>
                <p className="text-xs text-slate-500">{chartRange === 'monthly' ? 'New users in the last 6 months' : 'New users in the last 7 days'}</p>
              </div>
              <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                Peak: {maxTimelineValue}
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                <svg viewBox={`0 0 ${lineChartWidth} ${lineChartHeight}`} className="h-[260px] w-full">
                  <defs>
                    <linearGradient id="adminTrendLine" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="50%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                    <linearGradient id="adminTrendArea" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
                      <stop offset="65%" stopColor="#06b6d4" stopOpacity="0.08" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {[0, 1, 2, 3].map((step) => {
                    const y = lineChartPadding + ((lineChartHeight - lineChartPadding * 2) / 3) * step;
                    return (
                      <line
                        key={step}
                        x1={lineChartPadding}
                        y1={y}
                        x2={lineChartWidth - lineChartPadding}
                        y2={y}
                        stroke="#e2e8f0"
                        strokeDasharray="4 6"
                      />
                    );
                  })}

                  <path d={areaPath} fill="url(#adminTrendArea)" />
                  <path d={linePath} fill="none" stroke="url(#adminTrendLine)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

                  {selectedTimeline.map((item, index) => {
                    const usableWidth = lineChartWidth - lineChartPadding * 2;
                    const usableHeight = lineChartHeight - lineChartPadding * 2;
                    const x = lineChartPadding + (selectedTimeline.length === 1 ? usableWidth / 2 : (index / (selectedTimeline.length - 1)) * usableWidth);
                    const y = lineChartHeight - lineChartPadding - (item.value / maxTimelineValue) * usableHeight;

                    return (
                      <g key={`${chartRange}-${item.fullLabel}`}>
                        <circle cx={x} cy={y} r="6.5" fill="#ffffff" stroke="#14b8a6" strokeWidth="3.5" />
                        <circle cx={x} cy={y} r="14" fill="#06b6d4" fillOpacity="0.10" />
                        <text x={x} y={y - 16} textAnchor="middle" fontSize="12" fill="#0f172a" fontWeight="600">
                          {item.value}
                        </text>
                        <text x={x} y={lineChartHeight - 6} textAnchor="middle" fontSize="12" fill="#64748b">
                          {item.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

        </div>
      </section>

      <section className="rounded-3xl border border-emerald-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(240,253,244,0.86),rgba(236,254,255,0.72))] p-6 shadow-xl shadow-emerald-100/30">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#22c55e,#06b6d4)] text-white shadow-lg shadow-emerald-200/50">
            <UserPlus className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Add User</h2>
            <p className="text-sm text-slate-500">Create a new student or transfer admin access to a new account.</p>
          </div>
        </div>

        <form onSubmit={handleCreateUser} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Username</span>
            <input
              name="username"
              value={formState.username}
              onChange={handleInputChange}
              required
              className="w-full rounded-xl border border-emerald-100/80 bg-white/85 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-emerald-400 focus:bg-emerald-50/50 focus:shadow-md focus:shadow-emerald-100/50"
              placeholder="new-user"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <input
              name="email"
              type="email"
              value={formState.email}
              onChange={handleInputChange}
              required
              className="w-full rounded-xl border border-sky-100/80 bg-white/85 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-sky-400 focus:bg-sky-50/50 focus:shadow-md focus:shadow-sky-100/50"
              placeholder="user@example.com"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <input
              name="password"
              type="password"
              value={formState.password}
              onChange={handleInputChange}
              required
              minLength={6}
              className="w-full rounded-xl border border-amber-100/80 bg-white/85 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-amber-400 focus:bg-amber-50/50 focus:shadow-md focus:shadow-amber-100/50"
              placeholder="Minimum 6 characters"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Role</span>
            <select
              name="role"
              value={formState.role}
              onChange={handleInputChange}
              className="w-full rounded-xl border border-teal-100/80 bg-white/85 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-teal-400 focus:bg-teal-50/50 focus:shadow-md focus:shadow-teal-100/50"
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <div className="md:col-span-2 xl:col-span-4">
            <Button type="submit" disabled={creatingUser} className="bg-[linear-gradient(90deg,#10b981,#06b6d4,#3b82f6)] shadow-xl shadow-cyan-200/50 hover:shadow-2xl hover:shadow-cyan-200/60">
              <UserPlus className="h-4 w-4" />
              {creatingUser ? 'Creating...' : 'Create User'}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-sky-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(239,246,255,0.88),rgba(240,253,250,0.75))] p-6 shadow-xl shadow-sky-100/25">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Users Management</h2>
            <p className="text-sm text-slate-500">Manage each account&apos;s role, status, and open a dedicated progress page from the email link.</p>
          </div>
          <div className="rounded-full border border-white/90 bg-white/85 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm">
            {users.length} users
          </div>
        </div>

        <div className="overflow-x-auto rounded-[1.75rem] border border-white/90 bg-white/70 shadow-inner shadow-slate-100/60">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead>
              <tr className="bg-[linear-gradient(90deg,rgba(236,253,245,0.9),rgba(239,246,255,0.85),rgba(255,247,237,0.85))] text-left text-slate-600">
                <th className="px-4 py-4 font-semibold">User</th>
                <th className="px-2 py-4 font-semibold">Role</th>
                <th className="px-2 py-4 font-semibold">Status</th>
                <th className="px-2 py-4 font-semibold">Documents</th>
                <th className="px-2 py-4 font-semibold">Flashcards</th>
                <th className="px-2 py-4 font-semibold">Quizzes</th>
                <th className="px-2 py-4 font-semibold">Created</th>
                <th className="px-2 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((managedUser, index) => {
                const isSelf = managedUser.id === currentUser?.id;
                const isBusy = actingUserId === managedUser.id;
                const userInitials = getUserInitials(managedUser.username);

                return (
                  <tr key={managedUser.id} className={`align-middle transition-colors hover:bg-white/80 ${index % 2 === 0 ? 'bg-white/45' : 'bg-cyan-50/30'}`}>
                    <td className="px-4 py-4 pr-4">
                      <div className="flex items-center gap-3">
                        {managedUser.profileImage ? (
                          <img
                            src={managedUser.profileImage}
                            alt={managedUser.username}
                            className="h-11 w-11 shrink-0 rounded-2xl object-cover shadow-md shadow-slate-200"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-sm font-semibold text-white shadow-md shadow-emerald-500/20">
                            {userInitials}
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-slate-900">
                            {managedUser.username}
                            {isSelf ? <span className="ml-2 text-xs font-medium text-cyan-600">(you)</span> : null}
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate(`/admin/users/${managedUser.id}/progress`)}
                            className="text-left text-slate-500 underline-offset-4 transition hover:text-emerald-700 hover:underline"
                          >
                            {managedUser.email}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4">
                      <select
                        value={managedUser.role}
                        onChange={(event) => handleRoleChange(managedUser.id, event.target.value)}
                        disabled={isBusy}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-sm outline-none transition focus:border-cyan-400"
                      >
                        <option value="student">Student</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="py-4 pr-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusBadgeClasses[managedUser.status] || 'bg-slate-100 text-slate-700'}`}>
                        {managedUser.status}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="inline-flex min-w-10 justify-center rounded-full bg-sky-50 px-3 py-1 font-semibold text-sky-700">
                        {managedUser.stats.documentsCount}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="inline-flex min-w-10 justify-center rounded-full bg-violet-50 px-3 py-1 font-semibold text-violet-700">
                        {managedUser.stats.flashcardSetsCount}
                      </span>
                    </td>
                    <td className="py-4 pr-4">
                      <span className="inline-flex min-w-10 justify-center rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">
                        {managedUser.stats.quizzesCount}
                      </span>
                    </td>
                    <td className="py-4 pr-4 text-slate-500">{new Date(managedUser.createdAt).toLocaleDateString()}</td>
                    <td className="py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy || managedUser.status === 'active'}
                          onClick={() => handleStatusChange(managedUser.id, 'active')}
                        >
                          Activate
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy || isSelf || managedUser.status === 'suspended'}
                          onClick={() => handleStatusChange(managedUser.id, 'suspended')}
                        >
                          Suspend
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={isBusy || isSelf || managedUser.status === 'banned'}
                          onClick={() => handleStatusChange(managedUser.id, 'banned')}
                        >
                          Ban
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isBusy || isSelf}
                          onClick={() => handleDeleteUser(managedUser)}
                          className="border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                        >
                          <UserX className="h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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

        @keyframes sheen {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(120%); }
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

        .animate-sheen {
          animation: sheen 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default AdminPage;
