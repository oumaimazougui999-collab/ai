import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Mail, RefreshCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const VERIFICATION_EMAIL_KEY = 'verificationEmail';

const EmailVerify = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const inputRefs = useRef([]);
  const { sendVerificationOtp, verifyEmail } = useAuth();

  const [email, setEmail] = useState(() => location.state?.email || sessionStorage.getItem(VERIFICATION_EMAIL_KEY) || '');
  const [otp, setOtp] = useState(new Array(6).fill(''));
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [hasSentCode, setHasSentCode] = useState(Boolean(location.state?.emailJustSent));

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (email.trim()) {
      sessionStorage.setItem(VERIFICATION_EMAIL_KEY, email.trim());
      return;
    }

    sessionStorage.removeItem(VERIFICATION_EMAIL_KEY);
  }, [email]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) {
      return;
    }

    if (value.length > 1) {
      const pastedDigits = value.replace(/\D/g, '').slice(0, otp.length - index).split('');
      if (!pastedDigits.length) {
        return;
      }

      const nextOtp = [...otp];
      pastedDigits.forEach((digit, offset) => {
        nextOtp[index + offset] = digit;
      });
      setOtp(nextOtp);

      const nextFocusIndex = Math.min(index + pastedDigits.length, otp.length - 1);
      inputRefs.current[nextFocusIndex]?.focus();
      return;
    }

    const nextOtp = [...otp];
    nextOtp[index] = value;
    setOtp(nextOtp);

    if (value && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event, index) => {
    event.preventDefault();

    const pastedValue = event.clipboardData.getData('text').replace(/\D/g, '');
    if (!pastedValue) {
      return;
    }

    const nextOtp = [...otp];
    pastedValue
      .slice(0, otp.length - index)
      .split('')
      .forEach((digit, offset) => {
        nextOtp[index + offset] = digit;
      });

    setOtp(nextOtp);

    const nextFocusIndex = Math.min(index + pastedValue.length, otp.length - 1);
    inputRefs.current[nextFocusIndex]?.focus();
  };

  const handleKeyDown = (event, index) => {
    if (event.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    const otpValue = otp.join('');

    if (otpValue.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    const result = await verifyEmail(email.trim(), otpValue);
    setSubmitting(false);

    if (result) {
      sessionStorage.removeItem(VERIFICATION_EMAIL_KEY);
      navigate(result.user?.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    }
  };

  const handleResend = async () => {
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address first.');
      return;
    }

    setResending(true);
    const success = await sendVerificationOtp(email.trim());
    setResending(false);

    if (success) {
      setHasSentCode(true);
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
                  Sign In Code
                </p>
                <p className="text-sm text-slate-500">Enter the code from your email to finish signing in</p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">
                Complete your sign in
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">
                {hasSentCode
                  ? <>We sent a 6-digit code to <span className="font-semibold text-slate-800">{email || 'your email'}</span>. Enter it below to finish signing in.</>
                  : 'Enter your email and the 6-digit code you received. You can resend a code if needed.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="auth-label">Email</label>
                <div className="auth-input-wrap">
                  <Mail className="auth-input-icon" strokeWidth={2} />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="auth-input"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="auth-label">Verification Code</label>
                <div className="flex justify-between gap-2 sm:gap-3">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      ref={(element) => {
                        inputRefs.current[index] = element;
                      }}
                      value={digit}
                      onChange={(event) => handleChange(event.target.value, index)}
                      onPaste={(event) => handlePaste(event, index)}
                      onKeyDown={(event) => handleKeyDown(event, index)}
                      className="h-14 w-11 rounded-2xl border border-indigo-100 bg-white text-center text-xl font-semibold text-slate-900 shadow-sm outline-none transition-all duration-200 focus:border-indigo-400 focus:shadow-lg focus:shadow-indigo-100 sm:h-16 sm:w-12"
                    />
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3">
                  <p className="text-sm text-rose-700">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="auth-button group disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {submitting ? (
                    <>
                      <div className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Complete sign in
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
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 transition-colors duration-200 hover:text-indigo-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCcw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} strokeWidth={2.2} />
                {resending ? 'Sending a new code...' : 'Resend code'}
              </button>
            </div>
        </section>
      </div>
    </div>
  );
};

export default EmailVerify;
