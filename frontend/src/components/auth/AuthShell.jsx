import React from 'react';
import { BookOpenCheck, BrainCircuit, ChartSpline, Sparkles, Target } from 'lucide-react';

const highlights = [
  {
    icon: BrainCircuit,
    title: 'AI study coach',
    description: 'Generate summaries, quizzes, and flashcards from your course material in minutes.',
  },
  {
    icon: Target,
    title: 'Progress-driven learning',
    description: 'Track momentum, revisit weak areas, and build a smarter study routine.',
  },
  {
    icon: BookOpenCheck,
    title: 'Built for real students',
    description: 'A focused workspace for revision, comprehension, and long-term retention.',
  },
];

const AuthShell = ({ title, subtitle, children, footer }) => {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6 lg:px-10">
      <div className="hero-orb left-[-120px] top-[-80px] h-72 w-72 bg-emerald-300/24" />
      <div className="hero-orb right-[-120px] top-[22%] h-80 w-80 bg-teal-300/20" />
      <div className="hero-orb bottom-[-120px] left-[20%] h-72 w-72 bg-amber-200/18" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="hidden lg:block">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-emerald-200/80 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-emerald-700 shadow-lg shadow-emerald-100/70">
              <Sparkles className="h-4 w-4" strokeWidth={2.5} />
              Learning Platform
            </div>
            <h1 className="max-w-lg text-5xl font-bold leading-[1.02] text-slate-950">
              Study with an interface that feels built for real momentum.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-600">
              AI Assistant turns your notes, PDFs, and revision sessions into a guided learning system with structure, clarity, and progress you can actually feel.
            </p>

            <div className="mt-10 grid gap-4">
              {highlights.map((item) => (
                <div key={item.title} className="app-panel rounded-[26px] p-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-200/80">
                      <item.icon className="h-5 w-5" strokeWidth={2.4} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-4 rounded-[26px] border border-slate-200/70 bg-white/70 p-5 shadow-lg shadow-slate-200/60 backdrop-blur-xl">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-white">
                <ChartSpline className="h-6 w-6" strokeWidth={2.2} />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Designed for flow</p>
                <p className="mt-1 text-sm text-slate-700">
                  A calmer visual system, stronger hierarchy, and a cleaner study rhythm across the platform.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-shell relative px-5 py-6 sm:px-8 sm:py-8">
          <div className="relative">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-200/80">
                <BrainCircuit className="h-6 w-6" strokeWidth={2.4} />
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.22em] text-emerald-700">AI Assistant</p>
                <p className="text-sm text-slate-500">Smart learning workspace</p>
              </div>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-bold text-slate-950">{title}</h2>
              <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">{subtitle}</p>
            </div>

            {children}

            {footer && <div className="mt-8">{footer}</div>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AuthShell;
