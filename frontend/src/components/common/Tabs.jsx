import React from "react";

const Tabs = ({ tabs, activeTab, setActiveTab }) => {
  return (
    <div className="w-full">
      <div className="sticky top-[84px] z-20 rounded-[26px] border border-[#ece7ff] bg-white/92 p-2.5 shadow-[0_16px_40px_rgba(91,76,246,0.08)] backdrop-blur">
        <nav className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`relative inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                activeTab === tab.name
                  ? 'bg-gradient-to-r from-[#6c4df6] to-[#5b6df8] text-white shadow-[0_14px_30px_rgba(108,77,246,0.26)]'
                  : 'bg-white text-slate-600 ring-1 ring-[#ebe8fb] hover:bg-[#faf9ff] hover:text-slate-900'
              }`}
            >
              {tab.icon ? <tab.icon className="h-4 w-4 shrink-0" strokeWidth={2.2} /> : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="py-6">
        {tabs.map((tab) => {
          if (tab.name === activeTab) {
            return (
              <div
                key={tab.name}
                className="animate-in fade-in duration-300"
              >
                {tab.content}
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};

export default Tabs;
