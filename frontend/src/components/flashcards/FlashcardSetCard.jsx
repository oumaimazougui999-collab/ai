import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Sparkles, Trash2, TrendingUp } from "lucide-react";
import moment from "moment";

const FlashcardSetCard = ({ flashcardSet, onDelete, deleting = false }) => {
  const navigate = useNavigate();
  const hasObservedEvaluation = (card) => Boolean(card.isStarred) || Boolean(card.lastReviewed) || card.reviewCount > 0;

  const handleStudyNow = () => {
    navigate(`/documents/${flashcardSet.documentId._id}/flashcards`);
  };

  const evaluatedCount = flashcardSet.cards.filter(
    (card) => hasObservedEvaluation(card)
  ).length;
  const understoodCount = flashcardSet.cards.filter(
    (card) => card.isStarred
  ).length;
  const totalCards = flashcardSet.cards.length;
  const evaluationPercentage = totalCards > 0 ? Math.round((evaluatedCount / totalCards) * 100) : 0;
  const understoodPercentage = totalCards > 0 ? Math.round((understoodCount / totalCards) * 100) : 0;

  return <div
    className="group relative flex cursor-pointer flex-col justify-between rounded-[30px] border border-sky-100 bg-white p-6 shadow-[0_16px_45px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-1 hover:border-sky-200 hover:shadow-[0_24px_55px_rgba(59,130,246,0.12)] animate-pop-in"
    onClick={handleStudyNow}
  >
    {onDelete ? (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onDelete(flashcardSet);
        }}
        disabled={deleting}
        className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-rose-100 bg-white text-rose-500 shadow-sm transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
        aria-label={`Delete ${flashcardSet?.documentId?.title || 'flashcard set'}`}
      >
        <Trash2 className="h-4 w-4" strokeWidth={2.2} />
      </button>
    ) : null}

    <div className="space-y-4">
      <div className="flex items-start gap-4 pr-12">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100">
          <BookOpen className="w-6 h-6 text-sky-700" strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="mb-1 line-clamp-2 text-lg font-semibold text-slate-900" title={flashcardSet?.documentId?.title}>
            {flashcardSet?.documentId?.title}
          </h3>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Created {moment(flashcardSet.createdAt).fromNow()}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <div className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
          <span className="text-sm font-semibold text-slate-700">
            {totalCards} {totalCards === 1 ? 'Card' : 'Cards'}
          </span>
        </div>
        {evaluatedCount > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-sky-600" strokeWidth={2.5} />
            <span className="text-sm font-semibold text-sky-700">
              {evaluationPercentage}%
            </span>
          </div>
        )}
      </div>

      {totalCards > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">
              Self-Evaluation
            </span>
            <span className="text-sm font-semibold text-slate-700">
              {evaluatedCount}/{totalCards} evaluated
            </span>
          </div>
          <div className="relative h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 transition-all duration-200 ease-out"
              style={{ width: `${evaluationPercentage}%` }}
            />
          </div>
          <p className="text-[11px] font-medium text-slate-500">
            {understoodCount}/{totalCards} understood ({understoodPercentage}%)
          </p>
        </div>
      )}
    </div>

    <div className="mt-6 border-t border-slate-100 pt-4">
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleStudyNow();
        }}
        className="group/btn relative h-11 w-full overflow-hidden rounded-2xl bg-gradient-to-r from-sky-100 to-indigo-100 text-sm font-semibold text-sky-700 transition-all duration-200 hover:from-sky-500 hover:to-indigo-500 hover:text-white active:scale-95"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4" strokeWidth={2.5} />
          Study Now
        </span>
        <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover/btn:translate-x-full transition-transform duration-700" />
      </button>
    </div>
  </div>
};

export default FlashcardSetCard;
