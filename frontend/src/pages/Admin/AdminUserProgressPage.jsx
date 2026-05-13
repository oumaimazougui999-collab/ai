import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Target, FileText, ChevronRight, Send, MessageSquareText } from 'lucide-react';
import toast from 'react-hot-toast';
import adminService from '../../services/adminService';
import Spinner from '../../components/common/Spinner';
import Button from '../../components/common/Button';

const clampPercentage = (value) => Math.max(0, Math.min(Number(value) || 0, 100));

const getUserInitials = (username = '') =>
  username
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

const describeScore = (value) => {
  if (value >= 80) return 'Excellent';
  if (value >= 60) return 'Good';
  if (value >= 40) return 'Needs work';
  return 'Low';
};

const getScoreAccent = (value) => {
  if (value >= 80) {
    return { badge: 'border border-violet-200 bg-violet-100/80 text-violet-700', rail: 'from-violet-500 via-fuchsia-400 to-indigo-400' };
  }
  if (value >= 60) {
    return { badge: 'border border-fuchsia-200 bg-fuchsia-100/80 text-fuchsia-700', rail: 'from-fuchsia-500 via-violet-400 to-indigo-400' };
  }
  if (value >= 40) {
    return { badge: 'border border-purple-200 bg-purple-100/80 text-purple-700', rail: 'from-purple-500 via-violet-400 to-fuchsia-400' };
  }
  return { badge: 'border border-indigo-200 bg-indigo-100/80 text-indigo-700', rail: 'from-indigo-500 via-violet-400 to-fuchsia-400' };
};

const AdminUserProgressPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [userDetails, setUserDetails] = useState(null);
  const [selectedDocIndex, setSelectedDocIndex] = useState(0);
  const [feedbackForm, setFeedbackForm] = useState({
    message: '',
  });
  const [sendingFeedback, setSendingFeedback] = useState(false);

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const response = await adminService.getUserDetails(id);
        setUserDetails(response.data);
      } catch (error) {
        toast.error(error?.error || error?.message || 'Failed to load user progress.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserDetails();
  }, [id]);

  const handleFeedbackChange = (event) => {
    const { name, value } = event.target;
    setFeedbackForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSendFeedback = async (event) => {
    event.preventDefault();

    if (!feedbackForm.message.trim()) {
      toast.error('Please write feedback before sending.');
      return;
    }

    try {
      setSendingFeedback(true);
      const response = await adminService.sendUserFeedback(id, {
        subject: 'Feedback on your learning progress',
        message: feedbackForm.message,
      });

      toast.success(response?.message || 'Feedback email sent.');
      setFeedbackForm(() => ({
        message: '',
      }));
    } catch (error) {
      toast.error(error?.error || error?.message || 'Failed to send feedback email.');
    } finally {
      setSendingFeedback(false);
    }
  };

  if (loading) {
    return <Spinner size="lg" className="min-h-[60vh]" />;
  }

  const detailsUser = userDetails?.user;
  const detailsLearning = userDetails?.learning;

  if (!detailsUser || !detailsLearning) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-xl shadow-slate-200/40">
        <p className="text-sm text-slate-500">User details could not be loaded.</p>
      </div>
    );
  }

  const documents = detailsLearning.documents;
  const selectedDoc = documents.length > 0 ? documents[selectedDocIndex] : null;
  const docScore = selectedDoc ? selectedDoc.progress ?? 0 : 0;
  const progress = clampPercentage(docScore);
  const docAccent = getScoreAccent(docScore);
  const graphAccent = docScore >= 80
      ? { stroke: '#7c3aed', glow: 'rgba(124,58,237,0.18)', areaStart: 'rgba(167,139,250,0.30)', areaEnd: 'rgba(196,181,253,0.06)', chip: 'bg-violet-50 text-violet-700 border-violet-200' }
      : docScore >= 60
        ? { stroke: '#8b5cf6', glow: 'rgba(139,92,246,0.18)', areaStart: 'rgba(196,181,253,0.28)', areaEnd: 'rgba(221,214,254,0.06)', chip: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' }
        : docScore >= 40
          ? { stroke: '#9333ea', glow: 'rgba(147,51,234,0.18)', areaStart: 'rgba(216,180,254,0.28)', areaEnd: 'rgba(233,213,255,0.06)', chip: 'bg-purple-50 text-purple-700 border-purple-200' }
          : { stroke: '#6366f1', glow: 'rgba(99,102,241,0.18)', areaStart: 'rgba(199,210,254,0.28)', areaEnd: 'rgba(224,231,255,0.06)', chip: 'bg-indigo-50 text-indigo-700 border-indigo-200' };

  const graphHeight = 360;
  const progressY = graphHeight - (progress / 100) * 260 - 28;
  const graphLinePath = `M 36 ${graphHeight - 28} C 160 ${graphHeight - 28}, 240 ${progressY + 42}, 360 ${progressY + 18} S 560 ${progressY - 10}, 684 ${progressY}`;
  const graphAreaPath = `${graphLinePath} L 684 ${graphHeight - 28} L 36 ${graphHeight - 28} Z`;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[2rem] border border-violet-100/80 bg-[linear-gradient(135deg,#e8efff_0%,#e3e8ff_34%,#ebe4ff_70%,#f5defd_100%)] p-7 text-slate-900 shadow-xl shadow-violet-100/60">
        <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-indigo-200/30 blur-3xl" />
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-fuchsia-200/30 blur-3xl" />

        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            {detailsUser.profileImage ? (
              <img src={detailsUser.profileImage} alt={detailsUser.username} className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/10" />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 text-xl font-semibold text-slate-900 shadow-sm">
                {getUserInitials(detailsUser.username)}
              </div>
            )}

            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{detailsUser.username}</h1>
              <p className="text-sm text-slate-500">{detailsUser.email}</p>
            </div>
          </div>

          <Button variant="outline" onClick={() => navigate('/admin')} className="border-violet-200 bg-white/80 text-slate-700 hover:bg-white hover:border-violet-300">
            <ArrowLeft className="h-4 w-4" />
            Back To Admin
          </Button>
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200/70 bg-white p-6 shadow-xl shadow-slate-200/40">
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-500">Document Progress</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
                {selectedDoc ? selectedDoc.title : 'Select a document'}
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-slate-500">
                {selectedDoc ? selectedDoc.fileName : 'Choose a document to view its learning progress.'}
              </p>
            </div>
            <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${docAccent.badge}`}>
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/60 shadow-sm mr-1"><Target size={14} strokeWidth={2.4} /></div>
              <span>{describeScore(docScore)}</span>
            </div>
          </div>

          {documents.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {documents.map((doc, index) => {
                const isSelected = index === selectedDocIndex;
                const accent = getScoreAccent(doc.progress ?? 0);

                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => setSelectedDocIndex(index)}
                    className={`group inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                      isSelected
                        ? `border-transparent ${accent.badge} shadow-md`
                        : 'border-slate-200 bg-white text-slate-600 hover:border-violet-200 hover:bg-violet-50/40'
                    }`}
                  >
                    <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-all ${isSelected ? 'bg-white/60 shadow-sm' : 'bg-slate-100 group-hover:bg-violet-100 text-slate-400 group-hover:text-violet-500'}`}><FileText size={14} strokeWidth={2.2} /></div>
                    <span className="max-w-[120px] truncate">{doc.title}</span>
                    <ChevronRight className={`h-3.5 w-3.5 transition-transform ${isSelected ? 'rotate-90' : 'text-slate-300'}`} />
                  </button>
                );
              })}
            </div>
          )}

          {!selectedDoc ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
              <p className="text-sm text-slate-500">No documents uploaded yet.</p>
            </div>
          ) : (
            <div key={selectedDoc.id} className="overflow-hidden rounded-[1.75rem] border border-violet-100 bg-[linear-gradient(180deg,#ffffff_0%,#fbfaff_100%)] p-5 shadow-inner shadow-violet-100/30">
              <div className="relative rounded-[1.5rem] border border-violet-100/80 bg-[linear-gradient(180deg,#ffffff_0%,#fcfbff_100%)] p-4">
                <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(167,139,250,0.16),transparent_60%)]" />
                <svg viewBox={`0 0 720 ${graphHeight}`} className="relative h-[420px] w-full">
                  <defs>
                    <linearGradient id="overallAreaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={graphAccent.areaStart} />
                      <stop offset="100%" stopColor={graphAccent.areaEnd} />
                    </linearGradient>
                    <filter id="overallGlow">
                      <feGaussianBlur stdDeviation="12" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {[0, 25, 50, 75, 100].map((tick) => {
                    const y = graphHeight - 28 - (tick / 100) * 260;
                    return (
                      <g key={tick}>
                        <line x1="36" y1={y} x2="684" y2={y} stroke="#e9ddff" strokeDasharray="4 8" />
                        <text x="4" y={y + 4} fontSize="12" fill="#94a3b8">{tick}%</text>
                      </g>
                    );
                  })}

                  <line x1="36" y1={graphHeight - 28} x2="684" y2={graphHeight - 28} stroke="#ddd6fe" />
                  <path d={graphAreaPath} fill="url(#overallAreaGradient)" className="graph-area" />
                  <path d={graphLinePath} fill="none" stroke={graphAccent.stroke} strokeWidth="6" strokeLinecap="round" filter="url(#overallGlow)" className="graph-line" />
                  <circle cx="684" cy={progressY} r="10" fill="#fff" stroke={graphAccent.stroke} strokeWidth="5" className="graph-point" />
                  <circle cx="684" cy={progressY} r="22" fill={graphAccent.glow} className="graph-pulse" />

                  <g className="graph-label">
                    <rect x="596" y={Math.max(progressY - 68, 18)} rx="18" ry="18" width="96" height="40" fill="#7c3aed" opacity="0.96" />
                    <text x="644" y={Math.max(progressY - 43, 43)} textAnchor="middle" fontSize="18" fontWeight="700" fill="#ffffff">
                      {progress}%
                    </text>
                  </g>
                </svg>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-3">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: graphAccent.stroke }} />
                    <span className="text-sm font-medium text-slate-700">{selectedDoc.title}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-5xl font-semibold tracking-tight text-slate-900">{progress}%</p>
                    <p className="text-sm text-slate-500">Current level</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="feedback-shell rounded-[2rem] border border-slate-200/70 bg-white p-4 shadow-xl shadow-slate-200/40 md:p-5">
        <div className="feedback-orb feedback-orb-a" />
        <div className="feedback-orb feedback-orb-b" />

        <form onSubmit={handleSendFeedback} className="relative space-y-3">
          <label htmlFor="feedback-message" className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.24em] text-violet-500">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-violet-100 text-violet-600 shadow-sm">
              <MessageSquareText size={14} strokeWidth={2.2} />
            </div>
            Feedback
          </label>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <textarea
              id="feedback-message"
              name="message"
              rows={1}
              value={feedbackForm.message}
              onChange={handleFeedbackChange}
              placeholder="Share encouragement, next steps, or specific advice based on this learner's progress."
              className="feedback-input min-h-[52px] w-full resize-none rounded-2xl border border-violet-100 bg-white/90 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-300 focus:bg-white"
            />
            <Button type="submit" disabled={sendingFeedback} className="feedback-send-button min-w-[160px] self-start md:self-auto gap-2.5">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                <Send size={12} strokeWidth={2.4} />
              </div>
              {sendingFeedback ? 'Sending...' : 'Send Feedback'}
            </Button>
          </div>
        </form>
      </section>

      <style>{`
        @keyframes draw-line {
          from { opacity: 0; stroke-dashoffset: 1200; }
          to { opacity: 1; stroke-dashoffset: 0; }
        }

        @keyframes reveal-area {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse-point {
          0%, 100% { transform: scale(0.9); opacity: 0.55; }
          50% { transform: scale(1.08); opacity: 0.9; }
        }

        @keyframes float-label {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .graph-line {
          stroke-dasharray: 1200;
          stroke-dashoffset: 1200;
          animation: draw-line 1400ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .graph-area {
          transform-origin: bottom center;
          animation: reveal-area 1000ms ease-out forwards;
        }

        .graph-point {
          animation: float-label 500ms ease-out 900ms both;
        }

        .graph-pulse {
          transform-origin: center;
          animation:
            float-label 500ms ease-out 900ms both,
            pulse-point 1800ms ease-in-out 1400ms infinite;
        }

        .graph-label {
          animation: float-label 500ms ease-out 1100ms both;
        }

        @keyframes feedback-float {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -10px, 0) scale(1.04); }
        }

        @keyframes feedback-reveal {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes feedback-glow {
          0%, 100% { box-shadow: 0 14px 30px rgba(124, 58, 237, 0.16); }
          50% { box-shadow: 0 18px 40px rgba(124, 58, 237, 0.24); }
        }

        .feedback-shell {
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(circle at top left, rgba(196, 181, 253, 0.18), transparent 32%),
            radial-gradient(circle at bottom right, rgba(224, 231, 255, 0.28), transparent 30%),
            linear-gradient(180deg, #ffffff 0%, #fcfbff 100%);
        }

        .feedback-shell form > div,
        .feedback-shell form > p,
        .feedback-shell form > .flex {
          animation: feedback-reveal 520ms ease-out both;
        }

        .feedback-orb {
          position: absolute;
          border-radius: 9999px;
          filter: blur(14px);
          opacity: 0.75;
          pointer-events: none;
          animation: feedback-float 4.5s ease-in-out infinite;
        }

        .feedback-orb-a {
          top: -22px;
          right: 60px;
          height: 96px;
          width: 96px;
          background: rgba(196, 181, 253, 0.34);
        }

        .feedback-orb-b {
          bottom: -28px;
          left: 46px;
          height: 120px;
          width: 120px;
          background: rgba(224, 231, 255, 0.55);
          animation-delay: 1.1s;
        }

        .feedback-send-button {
          animation: feedback-glow 3s ease-in-out infinite;
        }

        .feedback-input {
          line-height: 1.4;
        }

        .feedback-input::-webkit-scrollbar {
          width: 0;
          height: 0;
        }
      `}</style>
    </div>
  );
};

export default AdminUserProgressPage;
