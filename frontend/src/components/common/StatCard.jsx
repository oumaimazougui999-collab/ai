import React from 'react';

const StatCard = ({ label, value, icon: Icon, gradient = 'from-indigo-500 to-blue-500', shadowColor = 'shadow-indigo-500/20', description, trend, className = '' }) => {
  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white/85 p-6 shadow-lg shadow-slate-200/40 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/50 ${className}`}>
      <div className={`absolute -right-4 -top-4 h-20 w-20 rounded-full bg-gradient-to-br ${gradient} opacity-10 blur-2xl transition-opacity duration-300 group-hover:opacity-15`} />

      <div className="relative flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </span>
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg ${shadowColor} transition-transform duration-300 group-hover:scale-110`}>
          {Icon && <Icon className="h-5 w-5" strokeWidth={2.5} />}
        </div>
      </div>

      <div className="mt-5 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </div>

      {(description || trend) && (
        <div className="mt-2 flex items-center gap-2">
          {trend && (
            <span className={`text-xs font-semibold ${trend >= 0 ? 'text-indigo-600' : 'text-rose-600'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
          )}
          {description && (
            <span className="text-xs text-slate-500">{description}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
