import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Lock, Mail, RefreshCcw, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authService from '../../services/authService';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const initialEmail = useMemo(() => location.state?.email || '', [location.state?.email]);

  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [hasSentCode, setHasSentCode] = useState(false);
  const [error, setError] = useState('');
  const [sendingCode, setSendingCode] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleSendCode = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    setSendingCode(true);
    try {
      const response = await authService.sendResetOtp(email.trim());
      setHasSentCode(true);
      toast.success(response.message || 'Reset code sent to your email.');
    } catch (err) {
      const message = err.message || 'Failed to send reset code.';
      setError(message);
      toast.error(message);
    } finally {
      setSendingCode(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !otp.trim() || !newPassword || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setResettingPassword(true);
    try {
      const response = await authService.resetPassword(email.trim(), otp.trim(), newPassword);
      toast.success(response.message || 'Password updated successfully.');
      navigate('/login', { state: { email: email.trim() } });
    } catch (err) {
      const message = err.message || 'Failed to reset password.';
      setError(message);
      toast.error(message);
    } finally {
      setResettingPassword(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.12),_transparent_32%),linear-gradient(135deg,#f7fffb_0%,#ffffff_50%,#f3fbf8_100%)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="hero-orb left-[-120px] top-[-90px] h-72 w-72 bg-indigo-200/40" />
      <div className="hero-orb bottom-[-140px] right-[-120px] h-80 w-80 bg-blue-200/35" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-xl items-center justify-center">
        <section className="auth-surface animate-fade-up w-full px-5 py-6 sm:px-8 sm:py-8">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow-xl shadow-indigo-200/80">
                <BrainCircuit className="h-6 w-6" strokeWidth={2.4} />
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.22em] text-indigo-700">
                  Reset Password
                </p>
                <p className="text-sm text-slate-500">Secure your account quickly</p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
                Reset your password
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                Enter your email, receive a code, then choose your new password.
              </p>
            </div>

            <form onSubmit={hasSentCode ? handleResetPassword : handleSendCode} className="space-y-5">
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

              {hasSentCode && (
                <>
                  <div className="space-y-2">
                    <label className="auth-label">Verification Code</label>
                    <div className="auth-input-wrap">
                      <ShieldCheck
                        className={`auth-input-icon ${focusedField === 'otp' ? 'text-indigo-600' : ''}`}
                        strokeWidth={2}
                      />
                      <input
                        type="text"
                        value={otp}
                        onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                        onFocus={() => setFocusedField('otp')}
                        onBlur={() => setFocusedField(null)}
                        className="auth-input tracking-[0.3em]"
                        placeholder="123456"
                        inputMode="numeric"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="auth-label">New Password</label>
                    <div className="auth-input-wrap">
                      <Lock
                        className={`auth-input-icon ${focusedField === 'newPassword' ? 'text-indigo-600' : ''}`}
                        strokeWidth={2}
                      />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        onFocus={() => setFocusedField('newPassword')}
                        onBlur={() => setFocusedField(null)}
                        className="auth-input"
                        placeholder="Enter a new password"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="auth-label">Confirm Password</label>
                    <div className="auth-input-wrap">
                      <Lock
                        className={`auth-input-icon ${focusedField === 'confirmPassword' ? 'text-indigo-600' : ''}`}
                        strokeWidth={2}
                      />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        onFocus={() => setFocusedField('confirmPassword')}
                        onBlur={() => setFocusedField(null)}
                        className="auth-input"
                        placeholder="Confirm your new password"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>
                </>
              )}

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3">
                  <p className="text-sm text-rose-700">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={sendingCode || resettingPassword}
                className="auth-button group disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {sendingCode || resettingPassword ? (
                    <>
                      <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      {sendingCode ? 'Sending code...' : 'Updating password...'}
                    </>
                  ) : (
                    <>
                      {hasSentCode ? 'Reset password' : 'Send reset code'}
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        strokeWidth={2.4}
                      />
                    </>
                  )}
                </span>
              </button>

              {hasSentCode && (
                <button
                  type="button"
                  onClick={handleSendCode}
                  disabled={sendingCode || resettingPassword}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCcw className="h-4 w-4" strokeWidth={2.2} />
                  Resend code
                </button>
              )}
            </form>

            <div className="mt-8 border-t border-slate-200/70 pt-6">
              <p className="text-sm text-slate-600">
                Remembered your password?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-indigo-700 transition-colors duration-200 hover:text-indigo-800"
                >
                  Back to sign in
                </Link>
              </p>
            </div>
        </section>
      </div>
    </div>
  );
};

export default ResetPassword;
