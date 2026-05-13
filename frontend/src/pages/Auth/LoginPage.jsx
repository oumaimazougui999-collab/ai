import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import AuthShell from '../../components/auth/AuthShell';

const LoginPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location.state]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login(email.trim(), password);

      if (response.requiresEmailVerification) {
        navigate('/email-verify', {
          state: {
            email: response.email || email.trim(),
            emailJustSent: true,
            source: 'login',
          },
        });
        toast.success(response.message || 'Verification code sent to your email.');
        return;
      }

      const { token, user } = response;
      login(user, token);
      toast.success('Logged in successfully.');
      navigate(user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      const message = err.message || 'Failed to log in. Please check your credentials.';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Welcome back!"
      title="Sign in"
      subtitle="Continue your study session"
      footer={
        <p className="text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="auth-link">
            Create one
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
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
          <div className="flex items-center justify-between gap-4 ml-1">
            <label className="text-[13px] font-semibold text-slate-700">Password</label>
            <Link to="/reset-password" state={{ email }} className="auth-link text-xs">
              Forgot password?
            </Link>
          </div>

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
              placeholder="Enter your password"
              autoComplete="current-password"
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
                <span>Sign in</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>

        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200/60"></div>
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-transparent px-2 text-slate-500">or</span>
          </div>
        </div>
      </form>
    </AuthShell>
  );
};

export default LoginPage;
