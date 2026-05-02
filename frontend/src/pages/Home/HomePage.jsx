import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Brain,
  Sparkles,
  BookOpen,
  ArrowRight,
  Cpu,
  Leaf,
  Zap,
  TrendingUp,
  Users,
  Star,
  ChevronRight,
  Target,
  Rocket,
  Award,
} from "lucide-react";

const colorStyles = {
  indigo: {
    softBg: "from-indigo-50 to-indigo-100/40",
    iconBox: "from-indigo-100 to-indigo-200",
    iconText: "text-indigo-600",
    plainIconBg: "bg-indigo-100",
    plainIconText: "text-indigo-500",
    line: "from-indigo-400 to-transparent",
  },
  blue: {
    softBg: "from-blue-50 to-blue-100/40",
    iconBox: "from-blue-100 to-blue-200",
    iconText: "text-blue-600",
    plainIconBg: "bg-blue-100",
    plainIconText: "text-blue-500",
    line: "from-blue-400 to-transparent",
  },
  sky: {
    softBg: "from-sky-50 to-sky-100/40",
    iconBox: "from-sky-100 to-sky-200",
    iconText: "text-sky-600",
    plainIconBg: "bg-sky-100",
    plainIconText: "text-sky-500",
    line: "from-sky-400 to-transparent",
  },
};

const features = [
  {
    title: "Generate Summaries",
    desc: "Turn long documents into clear summaries instantly.",
    icon: Brain,
    color: "indigo",
    delay: 0.1,
  },
  {
    title: "Memorize Faster",
    desc: "Auto-create flashcards and boost retention.",
    icon: BookOpen,
    color: "blue",
    delay: 0.2,
  },
  {
    title: "Test Yourself",
    desc: "AI quizzes that adapt to your level.",
    icon: Sparkles,
    color: "sky",
    delay: 0.3,
  },
];

const heroCards = [
  { icon: Brain, text: "AI Summaries", color: "indigo", desc: "Instant document summarization" },
  { icon: BookOpen, text: "Smart Flashcards", color: "blue", desc: "Active recall made easy" },
  { icon: Sparkles, text: "Interactive Quizzes", color: "sky", desc: "Test your knowledge" },
];

const steps = [
  { step: "01", title: "Upload Materials", desc: "Upload your PDFs, notes, or any study material", icon: Brain, color: "indigo" },
  { step: "02", title: "AI Processing", desc: "Our AI extracts key concepts and creates study aids", icon: Cpu, color: "blue" },
  { step: "03", title: "Start Learning", desc: "Study with flashcards, quizzes, and summaries", icon: Target, color: "sky" },
];

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);
  const [hoveredCard, setHoveredCard] = useState(null);

  const particles = useMemo(
    () =>
      Array.from({ length: 20 }, (_, index) => ({
        id: index,
        top: `${(index * 17) % 100}%`,
        left: `${(index * 29) % 100}%`,
        delay: `${(index % 7) * 0.6}s`,
        duration: `${3 + (index % 5)}s`,
      })),
    []
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const stats = [
    {
      value: "Focused",
      label: "Study workflow",
      icon: Users,
      color: "indigo",
    },
    {
      value: "Clear",
      label: "Learning structure",
      icon: TrendingUp,
      color: "blue",
    },
    {
      value: "Ready",
      label: "For daily revision",
      icon: Star,
      color: "sky",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-gradient-to-br from-indigo-50/40 via-white to-blue-50/30 text-slate-800 relative">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute w-[600px] h-[600px] bg-indigo-200/25 blur-[120px] rounded-full top-[-100px] left-[-100px] animate-float" />
        <div className="absolute w-[500px] h-[500px] bg-blue-200/20 blur-[120px] rounded-full bottom-[-100px] right-[-100px] animate-float-delayed" />
        <div className="absolute w-[400px] h-[400px] bg-sky-200/15 blur-[100px] rounded-full top-[40%] left-[60%] animate-pulse-slow" />
        <div className="absolute w-[300px] h-[300px] bg-indigo-200/20 blur-[80px] rounded-full bottom-[20%] left-[10%] animate-float-slow" />
        <div className="absolute w-[200px] h-[200px] bg-amber-200/10 blur-[60px] rounded-full top-[60%] right-[15%] animate-spin-slow" />

        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute w-1 h-1 bg-indigo-400/30 rounded-full animate-particle"
            style={{
              top: particle.top,
              left: particle.left,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}
      </div>

      <header
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-lg border-b border-indigo-100"
            : "bg-white/30 backdrop-blur-md border-b border-indigo-100/30"
        }`}
      >
        <div className="flex items-center justify-between px-6 lg:px-10 py-4 lg:py-5 max-w-7xl mx-auto">
          <div className="flex items-center gap-2.5 group cursor-pointer">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-blue-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-all duration-300 animate-bounce-in">
              <Leaf className="text-white" size={18} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-300">
              AI Assistant
            </span>
          </div>

          <div className="hidden md:flex gap-8 items-center">
            <Link
              to="/login"
              className="text-sm text-slate-600 hover:text-indigo-600 transition-all duration-300 hover:scale-105 inline-block"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-sm font-semibold shadow-md hover:shadow-lg hover:scale-110 transition-all duration-300 animate-pulse-gentle"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="relative pt-32 lg:pt-40 pb-20 px-6 lg:px-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="animate-fade-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100/60 border border-indigo-200 mb-6 animate-slide-in-left">
              <div className="relative w-2 h-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
              </div>
              <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wide">
                AI-Powered Learning Platform
              </span>
            </div>
            <h1 className="text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-tight mb-6 text-slate-800">
              The Future of
              <br />
              <span className="bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-500 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto] relative inline-block">
                AI Learning
                <span className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full animate-expand-width home-expand-line" />
              </span>
            </h1>
            <p className="text-slate-500 mb-8 max-w-lg text-lg leading-relaxed animate-fade-in">
              Your intelligent assistant to generate summaries, quizzes, and
              flashcards instantly. Built for speed, clarity, and productivity.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-600 text-white font-semibold shadow-lg hover:shadow-indigo-200/50 hover:shadow-xl hover:scale-105 transition-all duration-300 group animate-bounce-in"
              >
                Get Started
                <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform duration-300" />
              </Link>
              <Link
                to="/login"
                className="px-7 py-3.5 rounded-xl border border-indigo-200 bg-white/50 backdrop-blur-sm hover:bg-white/80 hover:border-indigo-300 hover:scale-105 transition-all duration-300 font-medium animate-fade-in"
                style={{ animationDelay: "0.2s" }}
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="relative animate-float-card" style={{ animationDelay: "0.3s" }}>
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-200 to-blue-200 blur-2xl opacity-40 rounded-3xl animate-pulse-slow" />
            <div className="absolute -top-3 -right-3 w-16 h-16 bg-indigo-400/20 rounded-full blur-xl animate-ping-slow" />
            <div className="relative bg-white/80 backdrop-blur-2xl border border-indigo-100 p-8 rounded-3xl shadow-xl hover:scale-105 transition-all duration-500 hover:shadow-2xl hover:rotate-1">
              <h3 className="text-2xl font-bold mb-6 text-slate-800 flex items-center gap-2">
                <div className="relative">
                  <Cpu size={24} className="text-indigo-500" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                </div>
                AI Core Features
              </h3>

              <div className="space-y-5">
                {heroCards.map((item, idx) => {
                  const style = colorStyles[item.color];
                  return (
                    <div
                      key={item.text}
                      className="group relative"
                      onMouseEnter={() => setHoveredCard(idx)}
                      onMouseLeave={() => setHoveredCard(null)}
                    >
                      <div
                        className="flex items-center gap-3 text-slate-600 hover:translate-x-3 transition-all duration-300 cursor-pointer animate-slide-in-right"
                        style={{ animationDelay: `${0.4 + idx * 0.1}s` }}
                      >
                        <div className={`w-10 h-10 rounded-xl ${style.plainIconBg} flex items-center justify-center group-hover:scale-110 transition-all duration-300 group-hover:shadow-md`}>
                          <item.icon className={style.plainIconText} size={18} />
                        </div>
                        <div className="flex-1">
                          <span className="font-medium group-hover:text-indigo-600 transition-colors">
                            {item.text}
                          </span>
                          <p className="text-xs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            {item.desc}
                          </p>
                        </div>
                        {hoveredCard === idx && (
                          <ChevronRight size={16} className="text-indigo-500 animate-slide-in-right" />
                        )}
                      </div>
                      <div
                        className={`absolute bottom-0 left-0 h-0.5 bg-gradient-to-r ${style.line} transition-all duration-500 ${
                          hoveredCard === idx ? "w-full" : "w-0"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-16 px-6 lg:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, idx) => {
              const Icon = stat.icon;
              const style = colorStyles[stat.color];
              return (
                <div
                  key={stat.label}
                  className="text-center p-6 bg-white/50 backdrop-blur-sm rounded-2xl border border-indigo-100 shadow-sm hover:shadow-xl hover:scale-105 transition-all duration-500 animate-scale-up group"
                  style={{ animationDelay: `${idx * 0.15}s` }}
                >
                  <div className={`w-12 h-12 rounded-full ${style.plainIconBg} flex items-center justify-center mx-auto mb-3 group-hover:rotate-12 transition-all duration-300 group-hover:scale-110`}>
                    <Icon className={style.plainIconText} size={22} />
                  </div>
                  <div className="text-3xl font-bold text-slate-800 animate-count-up">{stat.value}</div>
                  <div className="text-xs text-slate-400 mt-1 group-hover:text-indigo-600 transition-colors duration-300">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative py-20 px-6 lg:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-block animate-bounce-in">
              <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider bg-indigo-100/50 px-4 py-1.5 rounded-full">
                Powerful Features
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold mt-4 mb-3 text-slate-800 animate-slide-in-up">
              Experience the Power of AI
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full mx-auto animate-expand-width" />
            <p className="text-slate-500 text-lg max-w-2xl mx-auto mt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              Everything you need to study smarter, not harder
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              const style = colorStyles[feature.color];
              return (
                <div
                  key={feature.title}
                  className={`group bg-gradient-to-br ${style.softBg} backdrop-blur-sm border border-slate-100 p-8 rounded-2xl shadow-sm hover:shadow-2xl hover:-translate-y-3 transition-all duration-500 animate-scale-up cursor-pointer`}
                  style={{ animationDelay: `${feature.delay}s` }}
                >
                  <div className="relative">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${style.iconBox} flex items-center justify-center mb-5 group-hover:scale-110 transition-all duration-300 group-hover:shadow-md animate-float-soft`}>
                      <Icon className={style.iconText} size={28} />
                    </div>
                    <div className="absolute -top-2 -right-2 w-5 h-5 bg-indigo-400 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 animate-ping-slow" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-slate-800 group-hover:text-indigo-600 transition-colors duration-300">
                    {feature.title}
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
                  <div className="mt-5 flex items-center text-indigo-600 text-sm font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:translate-x-2">
                    Learn more <ChevronRight size={16} className="ml-1 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative py-20 px-6 lg:px-10 bg-white/40 overflow-hidden">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-block animate-bounce-in">
              <span className="text-indigo-600 font-semibold text-sm uppercase tracking-wider bg-indigo-100/50 px-4 py-1.5 rounded-full">
                Simple Process
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold mt-4 mb-3 text-slate-800 animate-slide-in-up">
              How It Works
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full mx-auto animate-expand-width" />
            <p className="text-slate-500 text-lg max-w-2xl mx-auto mt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
              Three simple steps to transform your learning experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {steps.map((item, idx) => {
              const Icon = item.icon;
              const style = colorStyles[item.color];
              return (
                <div
                  key={item.step}
                  className="text-center group animate-slide-in-up stagger-item relative"
                  style={{ animationDelay: `${0.3 + idx * 0.15}s` }}
                >
                  <div className="relative">
                    <div className="absolute -inset-4 bg-gradient-to-r from-indigo-200 to-blue-200 rounded-full opacity-0 group-hover:opacity-30 transition-all duration-500 blur-xl" />
                    <div className={`relative w-20 h-20 mx-auto bg-gradient-to-br ${style.iconBox} rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 transition-all duration-500 shadow-md group-hover:shadow-xl`}>
                      <Icon className={style.iconText} size={32} />
                    </div>
                    <div className="absolute -top-2 right-[calc(50%-48px)] md:right-[calc(50%-56px)] w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg group-hover:scale-110 transition-all duration-300 animate-pulse">
                      {item.step}
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-slate-800 group-hover:text-indigo-600 transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="text-slate-500 group-hover:text-slate-700 transition-colors duration-300">
                    {item.desc}
                  </p>
                  {idx < 2 && (
                    <div className="hidden md:block absolute top-1/3 left-[66%] w-[34%]">
                      <div className="h-0.5 bg-gradient-to-r from-indigo-300 to-transparent animate-slide-in-left" />
                      <div className="absolute -right-1 -top-1 w-3 h-3 bg-indigo-400 rounded-full animate-pulse" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative py-20 px-6 lg:px-10 bg-gradient-to-br from-slate-800 via-slate-700 to-blue-800 mx-6 lg:mx-10 rounded-3xl my-10 overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg_width=%2260%22_height=%2260%22_viewBox=%220_0_60_60%22_xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg_fill=%22none%22_fill-rule=%22evenodd%22%3E%3Cg_fill=%22%23ffffff%22_fill-opacity=%220.03%22%3E%3Cpath_d=%22M36_34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6_34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6_4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-20" />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="text-center mb-12">
            <div className="inline-block animate-bounce-in">
              <span className="text-indigo-300 font-semibold text-sm uppercase tracking-wider bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-sm">
                Live Preview
              </span>
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-white mb-3 animate-slide-in-up">
              Beautiful Dashboard
            </h2>
            <div className="w-24 h-1 bg-gradient-to-r from-indigo-400 to-blue-400 rounded-full mx-auto animate-expand-width" />
            <p className="text-slate-300 text-lg mt-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
              See your progress at a glance
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20 animate-scale-up hover:scale-[1.02] transition-all duration-500" style={{ animationDelay: "0.2s" }}>
            <div className="bg-white rounded-xl overflow-hidden">
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-indigo-400 animate-pulse" />
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <div className="w-3 h-3 rounded-full bg-rose-400" />
                </div>
                <span className="text-xs text-slate-400 ml-2 font-mono">dashboard.ailearning.com</span>
              </div>
              <div className="p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-semibold text-slate-700">Recent Activity</h4>
                      <span className="text-xs text-indigo-600 cursor-pointer hover:underline animate-pulse-gentle">View all</span>
                    </div>
                    <div className="space-y-3">
                      {[1, 2, 3].map((item, idx) => (
                        <div
                          key={item}
                          className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:shadow-md hover:translate-x-1 transition-all duration-300 cursor-pointer animate-slide-in-right"
                          style={{ animationDelay: `${0.3 + idx * 0.1}s` }}
                        >
                          <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                            <BookOpen size={14} className="text-indigo-600" />
                          </div>
                          <div className="flex-1">
                            <div className="h-2 w-32 bg-slate-200 rounded animate-pulse-slow" />
                            <div className="h-1.5 w-24 bg-slate-100 rounded mt-2" />
                          </div>
                          <ChevronRight size={16} className="text-slate-300" />
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-5 hover:shadow-lg transition-all duration-300 animate-fade-in" style={{ animationDelay: "0.3s" }}>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-semibold text-indigo-700">AI Study Plan</span>
                      <Sparkles size={16} className="text-indigo-500 animate-spin-slow" />
                    </div>
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">Weekly Progress</span>
                        <span className="font-medium text-indigo-600">85%</span>
                      </div>
                      <div className="h-2 bg-indigo-200 rounded-full overflow-hidden">
                        <div className="h-full w-[85%] bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full animate-shimmer" />
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <div className="flex-1 text-center py-2 bg-white rounded-lg text-sm font-medium text-slate-700 hover:shadow-md hover:scale-105 transition-all duration-300 cursor-pointer">
                        Flashcards
                      </div>
                      <div className="flex-1 text-center py-2 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-lg text-sm font-medium text-white hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer">
                        Quiz
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative py-20 px-6 lg:px-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-indigo-500 to-blue-500 rounded-3xl p-12 shadow-2xl animate-scale-up hover:scale-[1.02] transition-all duration-500 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/10 transform -skew-x-12 translate-x-full group-hover:translate-x-0 transition-transform duration-1000" />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-5 animate-float-soft">
                <Rocket size={32} className="text-white animate-bounce-in" />
              </div>
              <h2 className="text-4xl font-bold mb-4 text-white animate-slide-in-up">
                Ready to Upgrade Your Learning?
              </h2>
              <p className="text-indigo-50 mb-8 text-lg animate-fade-in" style={{ animationDelay: "0.2s" }}>
                Join the next generation of AI-powered students.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/register"
                  className="px-10 py-4 rounded-xl bg-white text-indigo-600 font-bold shadow-md hover:shadow-xl hover:scale-110 transition-all duration-300 group-hover:animate-pulse-gentle"
                >
                  Start Now - It&apos;s Free
                </Link>
                <Link
                  to="/login"
                  className="px-10 py-4 rounded-xl bg-indigo-600/30 backdrop-blur-sm border border-white/30 text-white font-semibold hover:bg-indigo-600/50 hover:scale-105 transition-all duration-300"
                >
                  Sign In
                </Link>
              </div>
              <div className="flex items-center justify-center gap-2 mt-6">
                <Award size={14} className="text-indigo-200" />
                <p className="text-indigo-100 text-sm">No credit card required - Free forever tier</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="relative py-8 px-6 lg:px-10 border-t border-indigo-100 bg-white/40">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
            <div className="flex items-center gap-2 group cursor-pointer">
              <Leaf className="text-indigo-500 group-hover:rotate-12 transition-transform duration-300" size={18} />
              <span className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors duration-300">
                AI Assistant
              </span>
            </div>
            <p className="text-sm text-slate-400">
              © {new Date().getFullYear()} AI Assistant - Learn smarter with artificial intelligence
            </p>
            <div className="flex gap-6">
              <Link to="/login" className="text-xs text-slate-400 hover:text-indigo-600 hover:scale-105 transition-all duration-300 inline-block">
                Sign In
              </Link>
              <Link to="/register" className="text-xs text-slate-400 hover:text-indigo-600 hover:scale-105 transition-all duration-300 inline-block">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-up {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-25px) translateX(15px); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(25px) translateX(-15px); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        @keyframes float-soft {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes float-card {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.3; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.08); }
        }
        @keyframes pulse-gentle {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.85; transform: scale(1.02); }
        }
        @keyframes ping-slow {
          0% { transform: scale(0.8); opacity: 0.8; }
          100% { transform: scale(1.5); opacity: 0; }
        }
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        @keyframes expand-width {
          from { width: 0; opacity: 0; }
          to { width: 100%; opacity: 1; }
        }
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.3); }
          50% { opacity: 1; transform: scale(1.05); }
          70% { transform: scale(0.95); }
          100% { transform: scale(1); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes particle {
          0% { transform: translateY(0px) translateX(0px); opacity: 0; }
          50% { opacity: 0.5; }
          100% { transform: translateY(-100px) translateX(20px); opacity: 0; }
        }
        .animate-fade-up { animation: fade-up 0.7s ease-out forwards; opacity: 0; }
        .animate-slide-in-left { animation: slide-in-left 0.6s ease-out forwards; opacity: 0; }
        .animate-slide-in-right { animation: slide-in-right 0.6s ease-out forwards; opacity: 0; }
        .animate-slide-in-up { animation: slide-in-up 0.6s ease-out forwards; opacity: 0; }
        .animate-scale-up { animation: scale-up 0.5s ease-out forwards; opacity: 0; }
        .animate-fade-in { animation: fade-up 0.5s ease-out forwards; opacity: 0; }
        .animate-float { animation: float 8s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 10s ease-in-out infinite; }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-float-soft { animation: float-soft 4s ease-in-out infinite; }
        .animate-float-card { animation: float-card 5s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 6s ease-in-out infinite; }
        .animate-pulse-gentle { animation: pulse-gentle 2s ease-in-out infinite; }
        .animate-ping-slow { animation: ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite; }
        .animate-gradient { animation: gradient 3s ease infinite; background-size: 200% auto; }
        .animate-shimmer { position: relative; overflow: hidden; }
        .animate-shimmer::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent);
          animation: shimmer 2s infinite;
        }
        .animate-expand-width { animation: expand-width 0.8s ease-out forwards; }
        .animate-bounce-in { animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards; opacity: 0; }
        .animate-spin-slow { animation: spin-slow 4s linear infinite; }
        .animate-particle { animation: particle 4s ease-in-out infinite; }
        .home-expand-line { width: 6rem; }
      `}</style>
    </div>
  );
}
