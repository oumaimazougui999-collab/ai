import React from 'react';
import { FileText, Plus } from 'lucide-react';

const EmptyState = ({ onActionClick, title, description, buttonText, icon: Icon }) => {
  const DisplayIcon = Icon || FileText;

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-gradient-to-br from-slate-50/50 to-white px-6 py-16 text-center">
      <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200/50">
        <DisplayIcon className="h-8 w-8 text-slate-400" strokeWidth={2} />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mb-8 max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>
      {buttonText && onActionClick && (
        <button
          onClick={onActionClick}
          className="group relative inline-flex h-11 items-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all duration-200 active:scale-95 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 hover:from-indigo-600 hover:to-blue-600"
        >
          <span className="relative z-10 flex items-center gap-2">
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            {buttonText}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-white/20 to-white/0 translate-x-[-100%] transition-transform duration-700 group-hover:translate-x-[100%]" />
        </button>
      )}
    </div>
  );
};

export default EmptyState;
