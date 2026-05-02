import React from 'react';
import { Sparkles } from 'lucide-react';

const LearningPathPanel = ({ learningProgress }) => {
    if (!learningProgress) {
        return null;
    }

    const currentLevel = learningProgress.levels?.[learningProgress.currentLevel];

    return (
        <div className="mb-6">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-indigo-200 bg-white px-4 py-3 shadow-sm">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Sparkles className="h-5 w-5" />
                </div>
                <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-500">
                        Level
                    </p>
                    <p className="text-xl font-bold text-slate-950">
                        {currentLevel?.label || learningProgress.currentLevelLabel}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LearningPathPanel;
