import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, RefreshCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AuthShell from '../../components/auth/AuthShell';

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
    <AuthShell
      eyebrow="Verify your identity"
      title="Enter code"
      subtitle={hasSentCode ? `We sent a code to ${email}` : "Enter your email to receive a code"}
      footer={
        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-800 disabled:opacity-50"
        >
          <RefreshCcw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
          {resending ? 'Sending...' : 'Resend code'}
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-[13px] font-semibold text-slate-700 ml-1">Email address</label>
          <div className="auth-input-wrap relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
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

        <div className="space-y-4">
          <label className="text-[13px] font-semibold text-slate-700 ml-1">Verification Code</label>
          <div className="flex justify-between gap-2">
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
                className="h-12 w-full max-w-[48px] rounded-xl border border-slate-200 bg-white text-center text-xl font-bold text-slate-900 outline-none transition-all focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3">
            <p className="text-sm text-rose-600">{error}</p>
          </div>
        )}

        <div className="pt-2">
          <button type="submit" disabled={submitting} className="auth-button group">
            {submitting ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <>
                <span>Complete verification</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>
        </div>
      </form>
    </AuthShell>
  );
};

export default EmailVerify;
