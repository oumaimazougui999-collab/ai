import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import {
  Brain,
  Sparkles,
  BookOpen,
  ArrowRight,
  Zap,
  TrendingUp,
  Users,
  Star,
  Target,
  Rocket,
  Award,
  Play,
  CheckCircle,
  BarChart3,
  Clock,
  Shield,
  GraduationCap,
  ChevronDown,
  Layers,
  FileText,
  CalendarDays,
} from "lucide-react";

const violet = {
  50: "#f5f3ff", 100: "#ede9fe", 200: "#ddd6fe", 300: "#c4b5fd", 400: "#a78bfa",
  500: "#8b5cf6", 600: "#7c3aed", 700: "#6d28d9", 800: "#5b21b6", 900: "#4c1d95",
};

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 180, damping: 20 } },
};

const fadeLeft = {
  hidden: { opacity: 0, x: -32 },
  visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 180, damping: 20 } },
};

const fadeRight = {
  hidden: { opacity: 0, x: 32 },
  visible: { opacity: 1, x: 0, transition: { type: "spring", stiffness: 180, damping: 20 } },
};

const popIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 260, damping: 18 } },
};

const AnimatedSection = ({ children, className = "", delay = 0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={container}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
};

const CountUpNumber = ({ end, suffix = "", duration = 2 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = end / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setValue(end); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [inView, end, duration]);
  return <span ref={ref}>{value}{suffix}</span>;
};

export default function HomePage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.15], [1, 0.95]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const features = [
    {
      icon: FileText,
      title: "Smart Summaries",
      desc: "Upload any PDF or document and get AI-generated summaries in seconds. No more reading hundreds of pages.",
      gradient: "from-violet-500 to-purple-600",
      bg: "bg-violet-50",
      text: "text-violet-600",
      border: "border-violet-200",
    },
    {
      icon: BookOpen,
      title: "Auto Flashcards",
      desc: "AI extracts key concepts and creates flashcards automatically. Study with active recall for better retention.",
      gradient: "from-purple-500 to-fuchsia-600",
      bg: "bg-purple-50",
      text: "text-purple-600",
      border: "border-purple-200",
    },
    {
      icon: Brain,
      title: "Adaptive Quizzes",
      desc: "Take quizzes that adapt to your level. Identify weak spots and focus your study time where it matters most.",
      gradient: "from-fuchsia-500 to-pink-600",
      bg: "bg-fuchsia-50",
      text: "text-fuchsia-600",
      border: "border-fuchsia-200",
    },
    {
      icon: Sparkles,
      title: "AI Study Notes",
      desc: "Generate organized notes with categories and tags. Link them to documents for full traceability.",
      gradient: "from-amber-500 to-orange-600",
      bg: "bg-amber-50",
      text: "text-amber-600",
      border: "border-amber-200",
    },
    {
      icon: CalendarDays,
      title: "Exam Calendar",
      desc: "Plan your exams and study sessions. Never miss a deadline with smart reminders and scheduling.",
      gradient: "from-emerald-500 to-teal-600",
      bg: "bg-emerald-50",
      text: "text-emerald-600",
      border: "border-emerald-200",
    },
    {
      icon: BarChart3,
      title: "Progress Tracking",
      desc: "Visualize your learning journey. Track streaks, scores, and improvement over time with detailed analytics.",
      gradient: "from-sky-500 to-cyan-600",
      bg: "bg-sky-50",
      text: "text-sky-600",
      border: "border-sky-200",
    },
  ];

  const steps = [
    { step: "01", title: "Upload Your Documents", desc: "Drag and drop your PDFs, presentations, or any study material into the platform.", icon: FileText, gradient: "from-violet-500 to-purple-600" },
    { step: "02", title: "AI Analyzes Content", desc: "Our AI reads, extracts key concepts, and generates study materials automatically.", icon: Brain, gradient: "from-purple-500 to-fuchsia-600" },
    { step: "03", title: "Study Your Way", desc: "Choose from summaries, flashcards, quizzes, or AI-generated notes to study effectively.", icon: GraduationCap, gradient: "from-fuchsia-500 to-pink-600" },
  ];

  const testimonials = [
    { name: "Sarah M.", role: "Computer Science Student", text: "This platform changed how I study. I went from 3 hours to 45 minutes of study time per subject.", rating: 5, avatar: "SM" },
    { name: "Alex K.", role: "Medical Student", text: "The AI flashcards are incredible. They capture exactly what I need to know for my exams.", rating: 5, avatar: "AK" },
    { name: "Maria L.", role: "Engineering Student", text: "Being able to generate quizzes from my lecture notes saved me so much time before finals.", rating: 5, avatar: "ML" },
  ];

  const stats = [
    { value: 10, suffix: "K+", label: "Students", icon: Users },
    { value: 50, suffix: "K+", label: "Documents Processed", icon: FileText },
    { value: 95, suffix: "%", label: "Satisfaction Rate", icon: Star },
    { value: 3, suffix: "x", label: "Faster Learning", icon: Zap },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-800">
      {/* Progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 z-[60] h-1 origin-left bg-gradient-to-r from-violet-600 via-purple-500 to-fuchsia-500"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Header */}
      <motion.header
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? "bg-white/90 backdrop-blur-xl shadow-lg shadow-violet-900/5 border-b border-violet-100/50"
            : "bg-transparent"
        }`}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        <div className="flex items-center justify-between px-6 lg:px-10 py-4 max-w-7xl mx-auto">
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="w-9 h-9 bg-gradient-to-br from-violet-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30"
            >
              <GraduationCap className="text-white" size={18} />
            </motion.div>
            <span className="text-xl font-bold bg-gradient-to-r from-violet-700 to-purple-600 bg-clip-text text-transparent">
              AI StudyHub
            </span>
          </Link>

          <nav className="hidden md:flex gap-8 items-center">
            {["Features", "How it Works", "Testimonials"].map((item) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                whileHover={{ y: -2 }}
                className="text-sm font-medium text-slate-600 hover:text-violet-600 transition-colors"
              >
                {item}
              </motion.a>
            ))}
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-violet-600 transition-colors">
              Login
            </Link>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 transition-all"
              >
                Get Started Free
              </Link>
            </motion.div>
          </nav>

          <button
            className="md:hidden p-2 rounded-lg hover:bg-violet-50"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <div className="w-5 h-5 flex flex-col justify-center gap-1.5">
              <span className={`block h-0.5 w-5 bg-slate-700 transition-all ${mobileMenuOpen ? "rotate-45 translate-y-2" : ""}`} />
              <span className={`block h-0.5 w-5 bg-slate-700 transition-all ${mobileMenuOpen ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-5 bg-slate-700 transition-all ${mobileMenuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
            </div>
          </button>
        </div>

        {/* Mobile menu */}
        <motion.div
          initial={false}
          animate={mobileMenuOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
          className="md:hidden overflow-hidden bg-white border-t border-violet-100"
        >
          <div className="px-6 py-4 space-y-3">
            {["Features", "How it Works", "Testimonials"].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(/\s+/g, "-")}`} className="block text-sm font-medium text-slate-600 hover:text-violet-600 py-2">
                {item}
              </a>
            ))}
            <Link to="/login" className="block text-sm font-medium text-slate-600 hover:text-violet-600 py-2">Login</Link>
            <Link to="/register" className="block text-center px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white text-sm font-semibold">Get Started Free</Link>
          </div>
        </motion.div>
      </motion.header>

      {/* Hero Section */}
      <motion.section
        className="relative pt-28 lg:pt-36 pb-20 px-6 lg:px-10 overflow-hidden"
        style={{ opacity: heroOpacity, scale: heroScale }}
      >
        {/* Background */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-200/30 rounded-full blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-200/20 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-0 w-[300px] h-[300px] bg-fuchsia-200/15 rounded-full blur-[80px]" />
          {/* Grid pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(139,92,246,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(139,92,246,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <motion.div initial="hidden" animate="visible" variants={container} className="relative z-10">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 border border-violet-200 mb-6">
                <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                <span className="text-xs font-semibold text-violet-700">AI-Powered Learning Platform</span>
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-[1.08] mb-6 tracking-tight">
                Learn Smarter,
                <br />
                <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 bg-clip-text text-transparent">
                  Not Harder
                </span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-slate-500 mb-8 max-w-lg text-lg leading-relaxed">
                Upload your documents and let AI create summaries, flashcards, quizzes, and organized study notes instantly. Save hours of study time.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/register"
                    className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold shadow-xl shadow-violet-500/25 hover:shadow-violet-500/40 transition-all"
                  >
                    Start Learning Free
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/login"
                    className="flex items-center gap-2 px-8 py-4 rounded-2xl border border-slate-200 bg-white text-slate-700 font-semibold hover:border-violet-200 hover:bg-violet-50/50 transition-all"
                  >
                    <Play size={16} className="text-violet-500" />
                    Sign In
                  </Link>
                </motion.div>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-8 flex items-center gap-4 text-sm text-slate-500">
                <div className="flex -space-x-2">
                  {["bg-violet-400", "bg-purple-400", "bg-fuchsia-400", "bg-amber-400"].map((c, i) => (
                    <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-white flex items-center justify-center text-white text-xs font-bold`}>
                      {["S", "A", "M", "J"][i]}
                    </div>
                  ))}
                </div>
                <span>Trusted by <strong className="text-slate-700">10,000+</strong> students</span>
              </motion.div>
            </motion.div>

            {/* Hero visual */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 180 }}
              className="relative"
            >
              <div className="relative bg-white rounded-3xl border border-violet-100 shadow-2xl shadow-violet-900/10 p-6 lg:p-8">
                {/* Browser bar */}
                <div className="flex items-center gap-2 mb-5 pb-4 border-b border-slate-100">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex-1 mx-4">
                    <div className="bg-slate-50 rounded-lg px-3 py-1.5 text-xs text-slate-400 font-mono">aistudyhub.com/dashboard</div>
                  </div>
                </div>

                {/* Dashboard mockup */}
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: "Study Streak", value: "12 days", icon: Zap, color: "text-amber-500", bg: "bg-amber-50" },
                      { label: "Documents", value: "24", icon: FileText, color: "text-violet-500", bg: "bg-violet-50" },
                      { label: "Avg Score", value: "87%", icon: BarChart3, color: "text-emerald-500", bg: "bg-emerald-50" },
                    ].map((stat, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + i * 0.15 }}
                        className="rounded-xl border border-slate-100 p-3"
                      >
                        <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center mb-2`}>
                          <stat.icon className={`w-4 h-4 ${stat.color}`} />
                        </div>
                        <div className="text-lg font-bold text-slate-800">{stat.value}</div>
                        <div className="text-[10px] text-slate-400">{stat.label}</div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Recent activity */}
                  <div className="rounded-xl border border-slate-100 p-4">
                    <div className="text-xs font-semibold text-slate-500 mb-3">Recent Activity</div>
                    {[
                      { title: "Machine Learning Notes", type: "Summary", time: "2 min ago", color: "bg-violet-100 text-violet-600" },
                      { title: "Data Structures Quiz", type: "Quiz - 92%", time: "1 hr ago", color: "bg-emerald-100 text-emerald-600" },
                      { title: "React Flashcards", type: "Flashcards", time: "3 hr ago", color: "bg-purple-100 text-purple-600" },
                    ].map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 + i * 0.12 }}
                        className="flex items-center gap-3 py-2"
                      >
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md ${item.color}`}>{item.type}</span>
                        <span className="text-xs font-medium text-slate-700 flex-1 truncate">{item.title}</span>
                        <span className="text-[10px] text-slate-400">{item.time}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <motion.div
                animate={{ y: [-6, 6, -6] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -right-4 bg-white rounded-2xl border border-violet-100 shadow-xl shadow-violet-900/10 px-4 py-2.5 flex items-center gap-2"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">AI Ready</div>
                  <div className="text-[10px] text-slate-400">3 models active</div>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [6, -6, 6] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-4 -left-4 bg-white rounded-2xl border border-emerald-100 shadow-xl shadow-emerald-900/10 px-4 py-2.5 flex items-center gap-2"
              >
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <div>
                  <div className="text-xs font-bold text-slate-800">Quiz Complete</div>
                  <div className="text-[10px] text-emerald-600 font-semibold">Score: 92%</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="flex justify-center mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <motion.a
            href="#features"
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex flex-col items-center gap-1 text-slate-400 hover:text-violet-500 transition-colors"
          >
            <span className="text-xs font-medium">Scroll to explore</span>
            <ChevronDown size={16} />
          </motion.a>
        </motion.div>
      </motion.section>

      {/* Stats Bar */}
      <AnimatedSection className="relative py-12 px-6 lg:px-10 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2240%22%20height%3D%2240%22%20viewBox%3D%220%200%2040%2040%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22%23fff%22%20fill-opacity%3D%220.05%22%3E%3Cpath%20d%3D%22M20%2020c0-5.5-4.5-10-10-10S0%2014.5%200%2020s4.5%2010%2010%2010%2010-4.5%2010-10zm20%200c0-5.5-4.5-10-10-10s-10%204.5-10%2010%204.5%2010%2010%2010%2010-4.5%2010-10z%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E')]" />
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
          {stats.map((stat, i) => (
            <motion.div key={i} variants={popIn} className="text-center">
              <div className="text-3xl lg:text-4xl font-extrabold text-white mb-1">
                <CountUpNumber end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-sm text-violet-200 flex items-center justify-center gap-1.5">
                <stat.icon size={14} />
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </AnimatedSection>

      {/* Features Section */}
      <section id="features" className="relative py-24 px-6 lg:px-10">
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-violet-100/40 rounded-full blur-[100px] -z-10" />
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 border border-violet-200 mb-4">
              <Layers className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-xs font-semibold text-violet-700">Features</span>
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">Excel</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-500 text-lg max-w-2xl mx-auto">
              A complete suite of AI-powered tools designed to transform how you study and retain information.
            </motion.p>
          </AnimatedSection>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: idx * 0.08, type: "spring", stiffness: 180 }}
                whileHover={{ y: -6, transition: { type: "spring", stiffness: 300 } }}
                className="group relative bg-white rounded-2xl border border-slate-100 p-7 shadow-sm hover:shadow-xl hover:shadow-violet-900/5 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-violet-700 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">{feature.desc}</p>
                <div className="mt-4 flex items-center gap-1 text-sm font-semibold text-violet-600 opacity-0 group-hover:opacity-100 transition-all translate-x-0 group-hover:translate-x-1">
                  Learn more <ArrowRight size={14} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="relative py-24 px-6 lg:px-10 bg-gradient-to-b from-violet-50/50 to-white">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 border border-violet-200 mb-4">
              <Target className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-xs font-semibold text-violet-700">How it Works</span>
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
              Three Steps to{" "}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">Smarter Study</span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-slate-500 text-lg max-w-2xl mx-auto">
              From upload to mastery in minutes, not hours.
            </motion.p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8 lg:gap-12 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-16 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-violet-200 via-purple-200 to-fuchsia-200" />

            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: idx * 0.15, type: "spring", stiffness: 180 }}
                className="relative text-center"
              >
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  className={`relative z-10 w-16 h-16 mx-auto bg-gradient-to-br ${step.gradient} rounded-2xl flex items-center justify-center shadow-xl mb-6`}
                >
                  <step.icon className="w-7 h-7 text-white" />
                </motion.div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg z-20">
                  {step.step}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{step.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed max-w-xs mx-auto">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="relative py-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-50 border border-violet-200 mb-4">
              <Star className="h-3.5 w-3.5 text-violet-500" />
              <span className="text-xs font-semibold text-violet-700">Testimonials</span>
            </motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-4">
              Loved by{" "}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">Students</span>
            </motion.h2>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: idx * 0.1, type: "spring", stiffness: 180 }}
                whileHover={{ y: -4, transition: { type: "spring", stiffness: 300 } }}
                className="bg-white rounded-2xl border border-slate-100 p-7 shadow-sm hover:shadow-xl hover:shadow-violet-900/5 transition-all"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-5 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{t.name}</div>
                    <div className="text-xs text-slate-400">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust badges */}
      <AnimatedSection className="py-16 px-6 lg:px-10 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Shield, title: "Secure & Private", desc: "Your data is encrypted and never shared" },
              { icon: Clock, title: "Save 70% Time", desc: "Study in minutes instead of hours" },
              { icon: TrendingUp, title: "Proven Results", desc: "95% of students improve their grades" },
              { icon: Award, title: "Free to Start", desc: "No credit card required, ever" },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                variants={popIn}
                className="flex items-start gap-4 p-5 rounded-xl bg-white border border-slate-100 shadow-sm"
              >
                <div className="w-10 h-10 rounded-lg bg-violet-50 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-800">{item.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* CTA Section */}
      <section className="relative py-24 px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", stiffness: 180 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 p-12 lg:p-16 text-center"
          >
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22%23fff%22%20fill-opacity%3D%220.04%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%222%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E')]" />

            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 300, delay: 0.2 }}
                className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm"
              >
                <Rocket size={28} className="text-white" />
              </motion.div>

              <h2 className="text-3xl lg:text-5xl font-extrabold text-white mb-4 tracking-tight">
                Ready to Transform Your Study Routine?
              </h2>
              <p className="text-violet-200 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of students who study smarter with AI. Start for free today.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/register"
                    className="group inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-white text-violet-700 font-bold shadow-xl hover:shadow-2xl transition-all"
                  >
                    Start Learning Free
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 text-white font-semibold hover:bg-white/25 transition-all"
                  >
                    Sign In
                  </Link>
                </motion.div>
              </div>

              <div className="flex items-center justify-center gap-2 mt-6 text-violet-200 text-sm">
                <CheckCircle size={14} />
                No credit card required
                <span className="mx-2">·</span>
                <CheckCircle size={14} />
                Free forever tier
                <span className="mx-2">·</span>
                <CheckCircle size={14} />
                Cancel anytime
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white py-10 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-purple-700 rounded-lg flex items-center justify-center">
                <GraduationCap className="text-white" size={16} />
              </div>
              <span className="font-bold bg-gradient-to-r from-violet-700 to-purple-600 bg-clip-text text-transparent">
                AI StudyHub
              </span>
            </div>
            <p className="text-sm text-slate-400">
              © {new Date().getFullYear()} AI StudyHub — Learn smarter with AI
            </p>
            <div className="flex gap-6">
              <Link to="/login" className="text-xs text-slate-400 hover:text-violet-600 transition-colors">Sign In</Link>
              <Link to="/register" className="text-xs text-slate-400 hover:text-violet-600 transition-colors">Get Started</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
