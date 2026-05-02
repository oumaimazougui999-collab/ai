import React from 'react';
import { GraduationCap } from 'lucide-react';

const BrandLogo = ({ compact = false, subtitle = 'Learning workspace', className = '' }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`.trim()}>
      <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-[16px] bg-gradient-to-br from-[#6d72ff] via-[#5d5df7] to-[#5a3ff2] text-white shadow-[0_16px_34px_rgba(93,93,247,0.28)]">
        <GraduationCap className="h-6 w-6" strokeWidth={2.3} />
      </div>

      {!compact ? (
        <div className="min-w-0">
          <p className="truncate text-[1.05rem] font-semibold leading-tight text-slate-950">
            AI Assistant
          </p>
          <p className="text-[0.96rem] leading-tight text-slate-500">{subtitle}</p>
        </div>
      ) : null}
    </div>
  );
};

export default BrandLogo;
