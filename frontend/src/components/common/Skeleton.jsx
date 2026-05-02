import React from 'react';

const Skeleton = ({ variant = 'text', className = '', lines = 3 }) => {
  const baseClass = 'animate-pulse rounded-md bg-slate-200/70';

  if (variant === 'text') {
    return (
      <div className={`space-y-3 ${className}`}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={`${baseClass} ${
              i === lines - 1 ? 'h-3 w-3/4' : 'h-3 w-full'
            }`}
          />
        ))}
      </div>
    );
  }

  if (variant === 'circular') {
    return <div className={`${baseClass} h-10 w-10 rounded-full ${className}`} />;
  }

  if (variant === 'rectangular') {
    return <div className={`${baseClass} h-full w-full ${className}`} />;
  }

  if (variant === 'card') {
    return (
      <div className={`rounded-2xl border border-slate-200/60 bg-white p-5 ${className}`}>
        <div className="mb-4 flex items-start justify-between">
          <div className={`${baseClass} h-12 w-12 rounded-xl`} />
          <div className={`${baseClass} h-4 w-16 rounded`} />
        </div>
        <div className="mb-2 h-4 w-3/4 rounded bg-slate-200/70 animate-pulse" />
        <div className="mb-3 h-3 w-1/2 rounded bg-slate-200/70 animate-pulse" />
        <div className="flex gap-2">
          <div className={`${baseClass} h-6 w-20 rounded-lg`} />
          <div className={`${baseClass} h-6 w-16 rounded-lg`} />
        </div>
      </div>
    );
  }

  return <div className={`${baseClass} ${className}`} />;
};

export default Skeleton;
