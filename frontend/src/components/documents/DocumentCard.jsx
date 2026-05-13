import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Trash2, BookOpen, BrainCircuit, Clock, User, Loader2, Star, CheckCircle, MoreHorizontal } from 'lucide-react';
import moment from 'moment';
import InteractiveTilt from '../common/InteractiveTilt';

const formatFileSize = (bytes) => {
  if (bytes === undefined || bytes === null) return 'N/A';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

const CARD_THEMES = [
  {
    card: 'border-violet-100 bg-[linear-gradient(145deg,#fbf7ff_0%,#ffffff_42%,#f2e8ff_100%)]',
    icon: 'from-violet-500 to-purple-600 shadow-violet-400/30',
    accent: 'bg-violet-500',
    text: 'text-violet-700',
    chip: 'from-violet-100 to-purple-100 text-violet-700',
    corner: 'bg-violet-300/35',
    sparkle: 'bg-violet-400',
  },
  {
    card: 'border-sky-100 bg-[linear-gradient(145deg,#f0fbff_0%,#ffffff_42%,#dcf7ff_100%)]',
    icon: 'from-sky-500 to-blue-600 shadow-sky-400/30',
    accent: 'bg-sky-500',
    text: 'text-sky-700',
    chip: 'from-sky-100 to-blue-100 text-sky-700',
    corner: 'bg-sky-300/35',
    sparkle: 'bg-teal-300',
  },
  {
    card: 'border-orange-100 bg-[linear-gradient(145deg,#fff9ed_0%,#ffffff_42%,#fff0d8_100%)]',
    icon: 'from-orange-500 to-amber-500 shadow-orange-400/30',
    accent: 'bg-orange-500',
    text: 'text-orange-700',
    chip: 'from-orange-100 to-amber-100 text-orange-700',
    corner: 'bg-orange-300/35',
    sparkle: 'bg-amber-300',
  },
  {
    card: 'border-pink-100 bg-[linear-gradient(145deg,#fff5fb_0%,#ffffff_42%,#ffe4f1_100%)]',
    icon: 'from-pink-500 to-rose-500 shadow-pink-400/30',
    accent: 'bg-pink-500',
    text: 'text-pink-700',
    chip: 'from-pink-100 to-rose-100 text-pink-700',
    corner: 'bg-pink-300/35',
    sparkle: 'bg-pink-300',
  },
];

const getCardTheme = (title = '') => {
  const code = String(title).split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return CARD_THEMES[code % CARD_THEMES.length];
};

const statusConfig = {
  processing: {
    label: 'Processing',
    bgColor: 'bg-violet-50',
    textColor: 'text-violet-700',
    borderColor: 'border-violet-200',
    icon: Loader2,
    animate: true,
  },
  ready: {
    label: 'Ready',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200',
    icon: CheckCircle,
    animate: false,
  },
  failed: {
    label: 'Failed',
    bgColor: 'bg-rose-50',
    textColor: 'text-rose-700',
    borderColor: 'border-rose-200',
    icon: null,
  },
};

const DocumentCard = ({
  document,
  onDelete,
  interactive = true,
  isFavorite = false,
  onToggleFavorite,
  showFavoriteToggle = false,
  viewMode = 'grid',
}) => {
  const navigate = useNavigate();
  const theme = getCardTheme(document.title || document.fileName);
  const status = statusConfig[document.status] || statusConfig.processing;
  const StatusIcon = status.icon;
  const extension = (document.fileName || document.title || 'PDF').split('.').pop()?.toUpperCase() || 'PDF';
  const isProcessing = document.status === 'processing';

  const renderFileIcon = (className, strokeWidth = 2) =>
    isProcessing ? (
      <Loader2 className={`${className} animate-spin`} strokeWidth={strokeWidth} />
    ) : (
      <FileText className={className} strokeWidth={strokeWidth} />
    );

  const handleNavigate = () => {
    if (!interactive || document.status === 'processing') return;
    navigate(`/documents/${document._id}`);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (!onDelete) return;
    onDelete(document);
  };

  const handleToggleFavorite = (e) => {
    e.stopPropagation();
    onToggleFavorite?.(document);
  };

  if (viewMode === 'list') {
    return (
      <div
        className={`group flex items-center gap-5 rounded-2xl border p-5 transition-all duration-300 ${theme.card} ${
          interactive && document.status === 'ready'
            ? 'cursor-pointer hover:border-violet-300 hover:shadow-xl hover:shadow-violet-100/50 hover:-translate-y-0.5'
            : document.status === 'processing'
              ? 'cursor-wait'
              : ''
        }`}
        onClick={handleNavigate}
      >
        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.icon} shadow-xl group-hover:scale-110 transition-transform duration-300`}>
          {renderFileIcon('h-8 w-8 text-white')}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="truncate text-base font-black text-slate-900" title={document.title}>
            {document.title}
          </h3>
          <div className="mt-2 flex items-center gap-4 text-sm text-slate-500">
            {document.fileSize !== undefined && (
              <span className="font-bold text-slate-700">{formatFileSize(document.fileSize)}</span>
            )}
            <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold ${status.bgColor} ${status.textColor} ${status.borderColor} border`}>
              {StatusIcon && <StatusIcon className={`h-3.5 w-3.5 ${status.animate ? 'animate-spin' : ''}`} strokeWidth={2} />}
              {status.label}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {document.flashcardCount !== undefined && (
            <span
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3 py-1.5 text-xs font-black text-violet-700 border border-violet-200"
            >
              <BookOpen className="h-3.5 w-3.5" />
              {document.flashcardCount}
            </span>
          )}
          {document.quizCount !== undefined && (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-black text-indigo-700 border border-indigo-200">
              <BrainCircuit className="h-3.5 w-3.5" />
              {document.quizCount}
            </span>
          )}

          {showFavoriteToggle && (
            <button
              onClick={handleToggleFavorite}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-all ${
                isFavorite
                  ? 'bg-violet-100 text-violet-500 shadow-lg shadow-violet-200/50'
                  : 'text-slate-400 hover:bg-violet-50 hover:text-violet-600'
              }`}
            >
              <Star className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={2} />
            </button>
          )}

          {onDelete && (
            <button
              onClick={handleDelete}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-rose-50 hover:text-rose-500"
            >
              <Trash2 className="h-5 w-5" strokeWidth={2} />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <InteractiveTilt
      disabled={!interactive || document.status !== 'ready'}
      maxTilt={9}
      scale={1.025}
      className="min-h-[330px]"
      contentClassName="h-full"
    >
      <div
        className={`group relative min-h-[330px] overflow-hidden rounded-[18px] border-4 border-white transition-all duration-500 ${theme.card} ${
          interactive && document.status === 'ready'
            ? 'cursor-pointer hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200/70'
            : document.status === 'processing'
              ? 'cursor-wait'
              : ''
        }`}
        onClick={handleNavigate}
      >
        <div className={`absolute -right-7 -top-10 h-28 w-28 rounded-full ${theme.corner}`} />
        <div className={`absolute right-4 top-14 h-14 w-14 rounded-full ${theme.corner}`} />
        <div className={`absolute right-7 top-24 h-5 w-5 rotate-45 opacity-70 ${theme.accent}`} />
        <div className={`absolute right-24 top-10 h-3 w-3 rotate-45 ${theme.sparkle}`} />
        <div className={`absolute bottom-0 left-0 h-1.5 w-full ${theme.accent}`} />

        <div
          className="relative z-10 flex h-full min-h-[330px] flex-col p-7"
          style={{ transform: 'translateZ(34px)', transformStyle: 'preserve-3d' }}
        >
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-br ${theme.icon} shadow-xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}>
              {renderFileIcon('h-7 w-7 text-white')}
            </div>
            <div className="flex items-center gap-2">
              {showFavoriteToggle && (
                <button
                  onClick={handleToggleFavorite}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300 ${
                    isFavorite
                      ? 'bg-violet-100 text-violet-500 shadow-lg shadow-violet-200/50'
                      : 'text-slate-400 opacity-0 hover:bg-violet-50 hover:text-violet-600 group-hover:opacity-100'
                  }`}
                  aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                  <Star className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={2} />
                </button>
              )}
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-all duration-300 hover:bg-white/70">
                <MoreHorizontal className="h-5 w-5" strokeWidth={2.5} />
              </div>
              {onDelete && (
                <button
                  onClick={handleDelete}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 opacity-0 transition-all duration-300 hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                  aria-label="Delete document"
                >
                  <Trash2 className="h-5 w-5" strokeWidth={2} />
                </button>
              )}
            </div>
          </div>

          <h3 className="mb-4 truncate text-lg font-black text-slate-950" title={document.title}>
            {document.title}
          </h3>

          <div className="mb-5 flex flex-wrap items-center gap-2 text-sm">
            <span className={`rounded-md border border-current/25 bg-white/60 px-1.5 py-0.5 text-xs font-black ${theme.text}`}>
              {extension}
            </span>
            {document.fileSize !== undefined && (
              <>
                <span className="text-slate-400">-</span>
                <span className="font-semibold text-slate-500">{formatFileSize(document.fileSize)}</span>
              </>
            )}
          </div>

          <div className="mb-8">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-black border ${status.bgColor} ${status.textColor} ${status.borderColor}`}>
              {StatusIcon && <StatusIcon className={`h-3.5 w-3.5 ${status.animate ? 'animate-spin' : ''}`} strokeWidth={2} />}
              {status.label}
            </span>
          </div>

          {document.owner && (
            <div className="mb-5 inline-flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2 border border-sky-200">
              <User className="h-4 w-4 text-sky-600" strokeWidth={2} />
              <span className="text-xs font-bold text-sky-700">{document.owner.username}</span>
            </div>
          )}

          {document.status === 'failed' && document.errorMessage && (
            <p className="mb-5 text-sm leading-6 text-rose-600 font-medium" title={document.errorMessage}>
              {document.errorMessage}
            </p>
          )}

          <div className="mt-auto grid grid-cols-2 gap-3">
            {document.flashcardCount !== undefined && (
              <div className={`inline-flex items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r px-3 py-3 ${theme.chip}`}>
                <BookOpen className="h-4 w-4" strokeWidth={2.4} />
                <span className="text-xs font-black">{document.flashcardCount} card{document.flashcardCount === 1 ? '' : 's'}</span>
              </div>
            )}
            {document.quizCount !== undefined && (
              <div className={`inline-flex items-center justify-center gap-2 rounded-[12px] bg-gradient-to-r px-3 py-3 ${theme.chip}`}>
                <BrainCircuit className="h-4 w-4" strokeWidth={2.4} />
                <span className="text-xs font-black">{document.quizCount} quiz{document.quizCount === 1 ? '' : 'zes'}</span>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Clock className="h-4 w-4" strokeWidth={2} />
            <span>{moment(document.createdAt).fromNow()}</span>
          </div>
        </div>
      </div>
    </InteractiveTilt>
  );
};

export default DocumentCard;
