import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Trash2, BookOpen, BrainCircuit, Clock, User, Loader2, Star } from 'lucide-react';
import moment from 'moment';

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

const statusConfig = {
  processing: {
    label: 'Processing',
    color: 'bg-amber-100 text-amber-700',
    icon: Loader2,
    animate: true,
  },
  ready: {
    label: 'Ready',
    color: 'bg-indigo-100 text-indigo-700',
    icon: null,
  },
  failed: {
    label: 'Failed',
    color: 'bg-rose-100 text-rose-700',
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
}) => {
  const navigate = useNavigate();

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

  const status = statusConfig[document.status] || statusConfig.processing;
  const StatusIcon = status.icon;

  return (
    <div
      className={`group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)] transition-all duration-300 ${
        interactive && document.status === 'ready'
          ? 'cursor-pointer hover:-translate-y-1 hover:border-indigo-200 hover:shadow-[0_24px_60px_rgba(79,70,229,0.10)]'
          : document.status === 'processing'
            ? 'cursor-wait'
            : ''
      } animate-pop-in`}
      onClick={handleNavigate}
    >
      <div className="absolute inset-0 rounded-[28px] bg-gradient-to-br from-indigo-500/0 to-blue-500/0 transition-all duration-300 group-hover:from-indigo-500/5 group-hover:to-blue-500/5 pointer-events-none" />

      <div className="relative z-10">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-lg transition-transform duration-300 group-hover:scale-110 ${
            document.status === 'failed'
              ? 'bg-gradient-to-br from-rose-500 to-red-500 shadow-rose-500/25'
              : document.status === 'processing'
                ? 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/25'
                : 'bg-gradient-to-br from-indigo-600 to-blue-600 shadow-indigo-500/25'
          }`}>
            <FileText className="h-6 w-6 text-white" strokeWidth={2} />
          </div>
          <div className="flex items-center gap-2">
            {showFavoriteToggle && (
              <button
                onClick={handleToggleFavorite}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200 ${
                  isFavorite
                    ? 'bg-amber-50 text-amber-500'
                    : 'text-slate-400 opacity-0 hover:bg-amber-50 hover:text-amber-500 group-hover:opacity-100'
                }`}
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Star className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} strokeWidth={2} />
              </button>
            )}
            {onDelete && (
              <button
                onClick={handleDelete}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all duration-200 hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
                aria-label="Delete document"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        <h3 className="mb-2 text-base font-semibold text-slate-900 truncate" title={document.title}>
          {document.title}
        </h3>

        <div className="mb-3 flex items-center gap-3 text-xs text-slate-500">
          {document.fileSize !== undefined && (
            <span className="font-medium">{formatFileSize(document.fileSize)}</span>
          )}
        </div>

        {document.owner && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700">
            <User className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{document.owner.username}</span>
          </div>
        )}

        <div className="mb-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.color}`}>
            {StatusIcon && <StatusIcon className={`h-3.5 w-3.5 ${status.animate ? 'animate-spin' : ''}`} strokeWidth={2} />}
            {status.label}
          </span>
        </div>

        {document.status === 'failed' && document.errorMessage && (
          <p className="mb-3 text-xs leading-5 text-rose-600" title={document.errorMessage}>
            {document.errorMessage}
          </p>
        )}

        <div className="flex items-center gap-3">
          {document.flashcardCount !== undefined && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5">
              <BookOpen className="h-3 w-3.5 text-indigo-600" strokeWidth={2} />
              <span className="text-xs font-semibold text-indigo-700">{document.flashcardCount}</span>
            </div>
          )}
          {document.quizCount !== undefined && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5">
              <BrainCircuit className="h-3.5 w-3.5 text-blue-600" strokeWidth={2} />
              <span className="text-xs font-semibold text-blue-700">{document.quizCount}</span>
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-5 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock className="h-3.5 w-3.5" strokeWidth={2} />
          <span>{moment(document.createdAt).fromNow()}</span>
        </div>
      </div>
    </div>
  );
};

export default DocumentCard;
