import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, User, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import AuthShell from '../../components/auth/AuthShell';

const getPasswordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  if (password.length < 6) return { score: 1, label: 'Weak', color: 'bg-rose-500' };

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-rose-500' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-indigo-500' };
  return { score: 4, label: 'Strong', color: 'bg-sky-500' };
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const passwordStrength = getPasswordStrength(password);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await authService.register(username.trim(), email.trim(), password);

      if (!response.user) {
        throw new Error('Registration succeeded but account data is missing.');
      }

      if (response.requiresEmailVerification) {
        toast.success(response.message || 'Registration successful. Sign in to receive your verification code.');
        navigate('/login', {
          state: {
            email: response.user.email || email.trim(),
          },
        });
        return;
      }

      if (!response.token) {
        throw new Error('Registration succeeded but session data is missing.');
      }

      login(response.user, response.token);
      toast.success('Registration successful.');
      navigate(response.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const message = err.message || 'Failed to register. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Join us!"
      title="Create account"
      subtitle="Start your learning journey today"
      footer={
        <p className="text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 ml-1">Username</label>
          <div className="auth-input-wrap relative">
            <User
              className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${
                focusedField === 'username' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              onFocus={() => setFocusedField('username')}
              onBlur={() => setFocusedField(null)}
              className="auth-input"
              placeholder="yourusername"
              autoComplete="username"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 ml-1">Email address</label>
          <div className="auth-input-wrap relative">
            <Mail
              className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${
                focusedField === 'email' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            />
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
              className="auth-input"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 ml-1">Password</label>
          <div className="auth-input-wrap relative">
            <Lock
              className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 transition-colors ${
                focusedField === 'password' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
              className="auth-input pr-12"
              placeholder="At least 6 characters"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          {password && (
            <div className="space-y-2 px-1">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                      i <= passwordStrength.score ? passwordStrength.color : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                {passwordStrength.score >= 2 ? (
                  <Check className="h-3 w-3 text-indigo-500" />
                ) : (
                  <X className="h-3 w-3 text-rose-500" />
                )}
                <span className="text-xs text-slate-500">
                  Strength: <span className="font-semibold">{passwordStrength.label}</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3">
            <p className="text-sm text-rose-600">{error}</p>
          </div>
        )}

        <div className="pt-2">
          <button type="submit" disabled={loading} className="auth-button group">
            {loading ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <span>Create account</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </form>
    </AuthShell>
  );
};

export default RegisterPage;
