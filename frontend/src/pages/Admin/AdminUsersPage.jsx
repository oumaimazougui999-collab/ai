import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';

const initialFormState = {
  username: '',
  email: '',
  password: '',
  role: 'student',
};

const statusBadgeClasses = {
  active: 'bg-indigo-100 text-indigo-700',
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

const AdminUsersPage = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formState, setFormState] = useState(initialFormState);
  const [creatingUser, setCreatingUser] = useState(false);
  const [actingUserId, setActingUserId] = useState(null);

  const loadUsers = async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
    }

    try {
      const usersResponse = await adminService.getUsers();
      setUsers(usersResponse.data);
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to load users.');
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    loadUsers();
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
      await loadUsers({ silent: true });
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
      await loadUsers({ silent: true });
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
      await loadUsers({ silent: true });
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
      await loadUsers({ silent: true });
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to delete user.');
    } finally {
      setActingUserId(null);
    }
  };

  if (loading) {
    return <Spinner />;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-indigo-100/80 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(240,253,244,0.86),rgba(236,254,255,0.72))] p-6 shadow-xl shadow-indigo-100/30">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#0ea5e9,#06b6d4)] text-white shadow-lg shadow-indigo-200/50">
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
              className="w-full rounded-xl border border-indigo-100/80 bg-white/85 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-indigo-400 focus:bg-indigo-50/50 focus:shadow-md focus:shadow-indigo-100/50"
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
              className="w-full rounded-xl border border-blue-100/80 bg-white/85 px-4 py-3 text-sm text-slate-800 shadow-sm outline-none transition focus:border-blue-400 focus:bg-blue-50/50 focus:shadow-md focus:shadow-blue-100/50"
            >
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <div className="md:col-span-2 xl:col-span-4">
            <Button type="submit" disabled={creatingUser} className="bg-[linear-gradient(90deg,#4f46e5,#06b6d4,#3b82f6)] shadow-xl shadow-cyan-200/50 hover:shadow-2xl hover:shadow-cyan-200/60">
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
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 text-sm font-semibold text-white shadow-md shadow-indigo-500/20">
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
                            className="text-left text-slate-500 underline-offset-4 transition hover:text-indigo-700 hover:underline"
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
                      <span className="inline-flex min-w-10 justify-center rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700">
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
    </div>
  );
};

export default AdminUsersPage;
