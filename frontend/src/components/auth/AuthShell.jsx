import React from 'react';
import { BrainCircuit } from 'lucide-react';

const AuthShell = ({ title, subtitle, children, footer, eyebrow = 'Welcome back!' }) => {
  return (
    <div className="auth-page-bg relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      {/* Background Blobs */}
      <div className="animate-blob absolute -left-20 -top-20 h-96 w-96 rounded-full bg-purple-300 opacity-30 mix-blend-multiply blur-3xl filter" />
      <div className="animate-blob animation-delay-2000 absolute -right-20 -top-20 h-96 w-96 rounded-full bg-blue-300 opacity-30 mix-blend-multiply blur-3xl filter" />
      <div className="animate-blob animation-delay-4000 absolute -bottom-20 left-20 h-96 w-96 rounded-full bg-pink-300 opacity-30 mix-blend-multiply blur-3xl filter" />

      <div className="animate-entrance glass-auth-card relative z-10 w-full max-w-4xl shadow-2xl">
        <div className="grid lg:grid-cols-[40%_60%]">
          {/* Left Sidebar - Visual branding */}
          <div className="auth-gradient-sidebar hidden flex-col items-center justify-center p-12 text-center lg:flex">
            <div className="animate-float-gentle relative mb-8 flex h-24 w-24 items-center justify-center rounded-[32px] bg-white/40 shadow-xl backdrop-blur-md">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-purple-600 shadow-lg">
                <BrainCircuit className="h-10 w-10 text-white" />
              </div>
              
              {/* Decorative elements around logo */}
              <div className="absolute -left-4 top-0 h-2 w-2 rounded-full bg-white opacity-60" />
              <div className="absolute -right-2 top-10 h-3 w-3 rounded-full bg-white opacity-40" />
              <div className="absolute bottom-2 left-6 h-1.5 w-1.5 rounded-full bg-white opacity-50" />
            </div>
            
            <h1 className="mb-3 text-2xl font-bold text-slate-800">{eyebrow}</h1>
            <p className="max-w-[200px] text-sm leading-relaxed text-slate-600 opacity-80">
              Sign in to continue your study session
            </p>
            
            {/* Soft decorative shapes */}
            <div className="absolute -left-10 bottom-10 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
            <div className="absolute -right-5 top-20 h-24 w-24 rounded-full bg-purple-400/10 blur-xl" />
          </div>

          {/* Right Section - Form area */}
          <div className="flex flex-col bg-white/40 px-8 py-10 sm:px-12 lg:py-14">
            <div className="mb-10 text-center lg:text-left">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{title}</h2>
              {subtitle && <p className="mt-3 text-slate-500">{subtitle}</p>}
            </div>

            <div className="flex-1">
              {children}
            </div>

            {footer && (
              <div className="mt-10 border-t border-slate-200/50 pt-8 text-center lg:text-left">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthShell;

