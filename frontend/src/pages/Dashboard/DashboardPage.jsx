import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import progressService from '../../services/progressService';
import Spinner from '../../components/common/Spinner';
import { motion } from 'framer-motion';
import InteractiveTilt from '../../components/common/InteractiveTilt';
import {
  Gift,
  Clock,
  CheckCircle2,
  Flame,
  Bookmark,
  Calendar,
  FileText,
  BrainCircuit,
  MessageSquare,
  ChevronRight,
  ExternalLink,
  Crown
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const DashboardPage = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await progressService.getDashboardData();
        setDashboardData(data.data);
      } catch (error) {
        toast.error('Failed to fetch dashboard data.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <Spinner />;
  }

  const overview = dashboardData?.overview || { totalDocuments: 0, totalFlashcards: 0, totalQuizzes: 0, studyStreak: 0, averageScore: 0 };
  const recentDocs = dashboardData?.recentActivity?.documents || [];
  const recentQuizzes = dashboardData?.recentActivity?.quizzes || [];
  const progressTimeline = dashboardData?.progressTimeline || [];
  const quizTrend = dashboardData?.charts?.quizTrend || [];

  const progressData = progressTimeline.length > 0
    ? progressTimeline
        .slice(-7)
        .map((item) => ({
          name: new Date(item.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          value: Math.max(0, Math.min(item.value || 0, 100)),
          fullLabel: item.fullLabel,
        }))
    : quizTrend.length > 0
      ? quizTrend.slice(-7).map((item) => ({
          name: item.label,
          value: Math.max(0, Math.min(item.value || 0, 100)),
          fullLabel: item.fullLabel,
        }))
      : [];

  // Provide at least 1 value to make pie chart visible if all are 0
  const activityData = overview.totalDocuments === 0 && overview.totalQuizzes === 0 && overview.totalFlashcards === 0
    ? [{ name: 'No Activity', value: 1, color: '#e2e8f0' }]
    : [
        { name: 'Documents', value: overview.totalDocuments || 0, color: '#6366f1' },
        { name: 'Quizzes', value: overview.totalQuizzes || 0, color: '#ec4899' },
        { name: 'Flashcards', value: overview.totalFlashcards || 0, color: '#f59e0b' },
      ].filter(item => item.value > 0);

  const todayFocus = [
    ...recentQuizzes.slice(0, 2).map((q, i) => ({
      time: i === 0 ? '10:00 AM' : '03:00 PM',
      title: `Quiz: ${q.title || 'Untitled'}`,
      subtitle: `${q.totalQuestions} questions • Score: ${q.score}%`,
      icon: BrainCircuit,
      color: 'text-violet-500', bg: 'bg-violet-50',
      action: 'Review',
      link: q.completedAt ? `/quizzes/${q._id}/results` : `/quizzes/${q._id}`
    })),
    ...recentDocs.slice(0, 2).map((d, i) => ({
      time: i === 0 ? '12:00 PM' : '05:00 PM',
      title: `Read: ${d.title}`,
      subtitle: 'Document',
      icon: FileText,
      color: 'text-emerald-500', bg: 'bg-emerald-50',
      action: 'Read',
      link: `/documents/${d._id}`
    }))
  ].sort((a, b) => a.time.localeCompare(b.time));

  const mostRecentDoc = recentDocs.length > 0 ? recentDocs[0] : null;

  // Helper for small charts in stat cards
  const MiniChart = ({ color }) => (
    <svg className="w-full h-8" viewBox="0 0 100 30" preserveAspectRatio="none">
      <path
        d="M0,25 C20,20 30,5 50,15 C70,25 80,10 100,5"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 24 }
    }
  };

  return (
    <motion.div 
      className="pb-10 font-sans"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header Greeting */}
      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="text-[2rem] font-bold text-slate-900">
          Good morning, {user?.username || 'Oumaima'}!
        </h1>
        <p className="text-slate-500 mt-1">Ready to continue your learning journey?</p>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {/* Stat 1 */}
        <motion.div variants={itemVariants}>
          <InteractiveTilt className="h-full" contentClassName="h-full" maxTilt={8}>
            <div className="h-full rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-shadow hover:shadow-[0_8px_30px_rgb(139,92,246,0.12)]" style={{ transform: 'translateZ(28px)', transformStyle: 'preserve-3d' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Gift className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-slate-600">Study Streak</span>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-slate-900">{overview.studyStreak || 0}</span>
                <p className="text-xs font-medium text-slate-500 mt-1 flex items-center gap-1">
                  days in a row <Flame className="w-3.5 h-3.5 text-orange-500" />
                </p>
              </div>
              <MiniChart color="#8b5cf6" />
            </div>
          </InteractiveTilt>
        </motion.div>

        {/* Stat 2 */}
        <motion.div variants={itemVariants}>
          <InteractiveTilt className="h-full" contentClassName="h-full" maxTilt={8}>
            <div className="h-full rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-shadow hover:shadow-[0_8px_30px_rgb(59,130,246,0.12)]" style={{ transform: 'translateZ(28px)', transformStyle: 'preserve-3d' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-slate-600">Total Documents</span>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-slate-900">{overview.totalDocuments}</span>
                <p className="text-xs font-semibold text-blue-600 mt-1">Active items</p>
              </div>
              <MiniChart color="#3b82f6" />
            </div>
          </InteractiveTilt>
        </motion.div>

        {/* Stat 3 */}
        <motion.div variants={itemVariants}>
          <InteractiveTilt className="h-full" contentClassName="h-full" maxTilt={8}>
            <div className="h-full rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-shadow hover:shadow-[0_8px_30px_rgb(245,158,11,0.12)]" style={{ transform: 'translateZ(28px)', transformStyle: 'preserve-3d' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Bookmark className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-slate-600">Total Flashcards</span>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-slate-900">{overview.totalFlashcards}</span>
                <p className="text-xs font-semibold text-amber-600 mt-1">Cards to review</p>
              </div>
              <MiniChart color="#f59e0b" />
            </div>
          </InteractiveTilt>
        </motion.div>

        {/* Stat 4 */}
        <motion.div variants={itemVariants}>
          <InteractiveTilt className="h-full" contentClassName="h-full" maxTilt={8}>
            <div className="h-full rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-shadow hover:shadow-[0_8px_30px_rgb(16,185,129,0.12)]" style={{ transform: 'translateZ(28px)', transformStyle: 'preserve-3d' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <span className="text-sm font-semibold text-slate-600">Total Quizzes</span>
              </div>
              <div className="mb-4">
                <span className="text-3xl font-bold text-slate-900">{overview.totalQuizzes}</span>
                <p className="text-xs font-semibold text-emerald-600 mt-1">Completed</p>
              </div>
              <MiniChart color="#10b981" />
            </div>
          </InteractiveTilt>
        </motion.div>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Main Content Column */}
        <div className="flex-1 space-y-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Continue Learning */}
            <motion.div variants={itemVariants}>
              <InteractiveTilt className="h-full" contentClassName="h-full" maxTilt={10} scale={1.03}>
                <div className="group relative h-full overflow-hidden rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)]" style={{ transform: 'translateZ(34px)', transformStyle: 'preserve-3d' }}>
                  <div className="absolute top-0 right-8 w-8 h-12 bg-indigo-500 rounded-b-md transform origin-top transition-transform group-hover:scale-y-110"></div>
                  
                  <div className="flex items-center gap-2 mb-6">
                    <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-900">Continue Learning</h3>
                  </div>

                  {mostRecentDoc ? (
                    <>
                      <div className="flex items-center gap-5 mb-8">
                        <div className="w-20 h-20 rounded-2xl bg-[#1A1C29] flex items-center justify-center shrink-0 shadow-lg">
                          <FileText className="w-10 h-10 text-[#61DAFB]" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900 mb-2 truncate max-w-[180px]">{mostRecentDoc.title}</h4>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-600 rounded-full" style={{ width: '100%' }}></div>
                            </div>
                            <span className="text-xs font-bold text-slate-600">Ready</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-2">Recently accessed</p>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <Link to={`/documents/${mostRecentDoc._id}`} className="flex-1 bg-indigo-600 text-white font-semibold py-3 rounded-xl hover:bg-indigo-700 transition-colors text-center inline-block">
                          Continue
                        </Link>
                        <Link to="/documents" className="w-12 h-12 flex items-center justify-center border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors inline-block">
                          <ExternalLink className="w-5 h-5 mx-auto" />
                        </Link>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-6 text-center">
                      <FileText className="w-12 h-12 text-slate-300 mb-3" />
                      <p className="text-sm text-slate-500 mb-4">No recent documents found.</p>
                      <Link to="/documents/upload" className="bg-indigo-600 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/25">
                        Upload Document
                      </Link>
                    </div>
                  )}
                </div>
              </InteractiveTilt>
            </motion.div>

            {/* Today's Focus */}
            <motion.div variants={itemVariants} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">Today's Focus</h3>
                    <p className="text-xs text-slate-500">Your recent study tasks</p>
                  </div>
                </div>
              </div>

              {todayFocus.length > 0 ? (
                <div className="space-y-5">
                  {todayFocus.map((item, idx) => (
                    <div key={idx} className="flex gap-4 relative">
                      {idx !== todayFocus.length - 1 && (
                        <div className="absolute left-[54px] top-8 bottom-[-20px] w-px bg-slate-100"></div>
                      )}
                      <div className="w-[60px] text-xs font-semibold text-slate-500 pt-1 shrink-0">
                        {item.time}
                      </div>
                      <div className={`w-8 h-8 rounded-full ${item.bg} ${item.color} flex items-center justify-center shrink-0 z-10`}>
                        <item.icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 pb-1">
                        <div className="flex items-center justify-between">
                          <div className="min-w-0 pr-2">
                            <h4 className="text-sm font-bold text-slate-900 truncate max-w-[140px]">{item.title}</h4>
                            <p className="text-xs text-slate-500 mt-0.5 truncate">{item.subtitle}</p>
                          </div>
                          <Link to={item.link} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors shrink-0">
                            {item.action}
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center text-sm text-slate-500">
                  Upload a document to generate a study focus plan.
                </div>
              )}
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Your Progress */}
            <motion.div variants={itemVariants} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <Crown className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900">Your Progress</h3>
                </div>
                <select className="text-xs font-semibold text-slate-500 bg-transparent border-none outline-none cursor-pointer">
                  <option>Last 7 Days</option>
                </select>
              </div>
              <div className="h-[220px] w-full">
                {progressData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={progressData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} tickFormatter={(val) => `${val}%`} domain={[0, 100]} />
                      <Tooltip
                        formatter={(value) => [`${value}%`, 'Progress']}
                        labelFormatter={(_, payload) => payload?.[0]?.payload?.fullLabel || _}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }}
                      />
                      <Area type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-center text-sm text-slate-500">
                    No real progress data yet. Study documents, review flashcards, or finish quizzes to see your chart.
                  </div>
                )}
              </div>
            </motion.div>

            {/* Activity Overview */}
            <motion.div variants={itemVariants} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
              <h3 className="font-bold text-slate-900 mb-6">Activity Overview</h3>
              <div className="flex items-center justify-center gap-8 h-[220px]">
                <div className="w-[140px] h-[140px] relative">
                  <PieChart width={140} height={140}>
                      <Pie
                        data={activityData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                        stroke="none"
                      >
                        {activityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-slate-900">{overview.totalDocuments + overview.totalQuizzes + overview.totalFlashcards}</span>
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total Items</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {activityData.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                        <span className="text-sm font-medium text-slate-600">{item.name}</span>
                      </div>
                      <span className="text-sm font-semibold text-slate-900 ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="w-full xl:w-[320px] shrink-0 space-y-6">
          
          {/* Recent Documents */}
          <motion.div variants={itemVariants} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-slate-900">Recent Documents</h3>
              </div>
              <Link to="/documents" className="text-xs font-semibold text-indigo-600">View all</Link>
            </div>
            {recentDocs.length > 0 ? (
              <div className="space-y-4">
                {recentDocs.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0 border border-slate-100">
                      <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 pt-0.5 min-w-0">
                      <Link to={`/documents/${item._id}`} className="text-sm font-bold text-slate-900 leading-tight hover:text-indigo-600 truncate block">
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-400 mt-1">{new Date(item.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No documents yet.</p>
            )}
          </motion.div>

          {/* Recent Quiz Scores */}
          <motion.div variants={itemVariants} className="bg-white rounded-[32px] p-6 border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-900">Recent Quiz Scores</h3>
              <Link to="/quizzes" className="text-xs font-semibold text-indigo-600">View all</Link>
            </div>
            {recentQuizzes.length > 0 ? (
              <div className="space-y-5">
                {recentQuizzes.slice(0, 4).map((quiz, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-sm font-semibold mb-2">
                      <Link to={`/quizzes/${quiz._id}/results`} className="text-slate-700 hover:text-indigo-600 truncate max-w-[150px]">
                        {quiz.title}
                      </Link>
                      <span className={quiz.score >= 70 ? 'text-emerald-500' : 'text-amber-500'}>{quiz.score}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${quiz.score >= 70 ? 'bg-emerald-500' : 'bg-amber-500'} rounded-full`} style={{ width: `${quiz.score}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No quizzes completed yet.</p>
            )}
          </motion.div>

        </div>
      </div>
    </motion.div>
  );
};

function TrendingUp(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

export default DashboardPage;
