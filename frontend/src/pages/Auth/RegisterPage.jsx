import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Lock, Mail, User, Eye, EyeOff, Check, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';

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
                Register
              </p>
              <p className="text-sm text-slate-500">Create your learning space</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="auth-label">Username</label>
              <div className="auth-input-wrap">
                <User
                  className={`auth-input-icon ${focusedField === 'username' ? 'text-indigo-600' : ''}`}
                  strokeWidth={2}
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
                />
              </div>
            </div>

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
              <label className="auth-label">Password</label>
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
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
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

              {password && (
                <div className="space-y-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-colors ${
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
                      Password strength: <span className="font-semibold">{passwordStrength.label}</span>
                    </span>
                  </div>
                </div>
              )}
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
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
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
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-indigo-700 transition-colors duration-200 hover:text-indigo-800"
              >
                Sign in
              </Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default RegisterPage;
