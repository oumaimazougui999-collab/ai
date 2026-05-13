import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, RefreshCcw, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';
import authService from '../../services/authService';
import AuthShell from '../../components/auth/AuthShell';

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
    <AuthShell
      eyebrow="Recovery"
      title="Reset password"
      subtitle="Follow the steps to secure your account"
      footer={
        <p className="text-sm text-slate-600">
          Remembered password?{' '}
          <Link to="/login" className="auth-link">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={hasSentCode ? handleResetPassword : handleSendCode} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 ml-1">Email address</label>
          <div className="auth-input-wrap relative">
            <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 ${focusedField === 'email' ? 'text-indigo-600' : 'text-slate-400'}`} />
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

        {hasSentCode && (
          <div className="animate-fade-up space-y-6">
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 ml-1">Reset Code</label>
              <div className="auth-input-wrap relative">
                <ShieldCheck className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 ${focusedField === 'otp' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <input
                  type="text"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  onFocus={() => setFocusedField('otp')}
                  onBlur={() => setFocusedField(null)}
                  className="auth-input tracking-[0.2em]"
                  placeholder="123456"
                  inputMode="numeric"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 ml-1">New Password</label>
              <div className="auth-input-wrap relative">
                <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 ${focusedField === 'password' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  className="auth-input"
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-slate-700 ml-1">Confirm Password</label>
              <div className="auth-input-wrap relative">
                <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 ${focusedField === 'confirm' ? 'text-indigo-600' : 'text-slate-400'}`} />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  onFocus={() => setFocusedField('confirm')}
                  onBlur={() => setFocusedField(null)}
                  className="auth-input"
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3">
            <p className="text-sm text-rose-600">{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-2">
          <button type="submit" disabled={sendingCode || resettingPassword} className="auth-button group">
            {sendingCode || resettingPassword ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <span>{hasSentCode ? 'Reset password' : 'Send reset code'}</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>

          {hasSentCode && (
            <button
              type="button"
              onClick={handleSendCode}
              disabled={sendingCode || resettingPassword}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-[20px] border border-slate-200 bg-white/50 text-sm font-semibold text-slate-600 transition-all hover:bg-white hover:shadow-sm disabled:opacity-50"
            >
              <RefreshCcw className={`h-4 w-4 ${sendingCode ? 'animate-spin' : ''}`} />
              Resend code
            </button>
          )}
        </div>
      </form>
    </AuthShell>
  );
};

export default ResetPassword;
