import React from "react";
import { motion } from "framer-motion";

const Tabs = ({ tabs, activeTab, setActiveTab, activeClassName, inactiveClassName, shellClassName }) => {
  const activeClasses = activeClassName || 'bg-gradient-to-r from-violet-600 via-indigo-600 to-purple-600 text-white shadow-xl shadow-violet-500/30';
  const inactiveClasses = inactiveClassName || 'bg-white text-slate-600 ring-2 ring-violet-100 hover:bg-violet-50 hover:text-slate-900';
  const shellClasses = shellClassName || 'border border-violet-100 bg-white/95 shadow-2xl shadow-violet-100/30';

  return (
    <div className="w-full">
      <div className={`sticky top-[84px] z-20 rounded-[26px] p-3 backdrop-blur-xl ${shellClasses}`}>
        <nav className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              onClick={() => setActiveTab(tab.name)}
              className={`relative inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition-all duration-300 ${
                activeTab === tab.name
                  ? activeClasses
                  : inactiveClasses
              }`}
            >
              {tab.icon ? <tab.icon className="h-4 w-4 shrink-0" strokeWidth={2.2} /> : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="py-8">
        {tabs.map((tab) => {
          if (tab.name === activeTab) {
            return (
              <motion.div
                key={tab.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {tab.content}
              </motion.div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};

export default Tabs;
