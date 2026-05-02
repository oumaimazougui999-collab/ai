import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';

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
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(79,70,229,0.12),_transparent_32%),linear-gradient(135deg,#f8faff_0%,#ffffff_50%,#f5f7ff_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="hero-orb left-[-120px] top-[-90px] h-72 w-72 bg-indigo-200/40" />
      <div className="hero-orb bottom-[-140px] right-[-120px] h-80 w-80 bg-blue-200/35" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center justify-center">
        <section className="auth-surface animate-fade-up w-full px-5 py-7 sm:px-6 sm:py-8">
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-xl shadow-indigo-200/80">
              <BrainCircuit className="h-6 w-6" strokeWidth={2.4} />
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.22em] text-indigo-700">
                Sign In
              </p>
              <p className="text-sm text-slate-500">Continue your study session</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="auth-label">Email</label>
              <div className="auth-input-wrap">
                <Mail
                  className={`auth-input-icon ${focusedField === 'email' ? 'text-indigo-600' : ''}`}
                  strokeWidth={2}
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
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-4">
                <label className="auth-label">Password</label>
                <Link
                  to="/reset-password"
                  state={{ email }}
                  className="text-xs font-semibold text-indigo-700 transition-colors duration-200 hover:text-indigo-800"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="auth-input-wrap">
                <Lock
                  className={`auth-input-icon ${focusedField === 'password' ? 'text-indigo-600' : ''}`}
                  strokeWidth={2}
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
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3">
                <p className="text-sm text-rose-700">{error}</p>
              </div>
            )}

            <button type="submit" disabled={loading} className="auth-button group">
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={2.4}
                    />
                  </>
                )}
              </span>
            </button>
          </form>

          <div className="mt-8 border-t border-slate-200/70 pt-6">
            <p className="text-sm text-slate-600">
              Don&apos;t have an account?{' '}
              <Link
                to="/register"
                className="font-semibold text-indigo-700 transition-colors duration-200 hover:text-indigo-800"
              >
                Create one
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
