import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  FileText,
  Globe,
  LayoutDashboard,
  Menu,
  Shield,
  Users,
  X,
  Settings,
  StickyNote,
  TrendingUp,
} from 'lucide-react';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';
import ExamReminderManager from './ExamReminderManager';

const AppLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const mainRef = useRef(null);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, []);

  const isAdmin = user?.role === 'admin';

  const navigationItems = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: Shield, end: true },
        { to: '/admin/users', label: 'Users', icon: Users },
        { to: '/profile', label: 'Settings', icon: Settings },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/documents', label: 'Documents', icon: FileText },
        { to: '/notes', label: 'Notes', icon: StickyNote },
        { to: '/flashcards', label: 'Flashcards', icon: BookOpen },
        { to: '/progress', label: 'Progress', icon: TrendingUp },
        { to: '/community', label: 'Community', icon: Globe },
        { to: '/calendar', label: 'Calendar', icon: CalendarDays },
        { to: '/profile', label: 'Settings', icon: Settings },
      ];

  const closeSidebar = () => setIsSidebarOpen(false);
  const toggleSidebar = () => setIsSidebarOpen((value) => !value);

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    const timer = window.setTimeout(() => {
      setIsSidebarOpen(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#1A1C29] px-6 py-7 text-slate-300">
      <NavLink
        to={isAdmin ? '/admin' : '/dashboard'}
        end
        onClick={closeSidebar}
        className="mb-8 flex items-center gap-3 transition-all duration-200 focus:outline-none"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/30">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4L4 8L12 12L20 8L12 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 12L12 16L20 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 16L12 20L20 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <h2 className="text-[1.1rem] font-bold text-white leading-tight">AI StudyHub</h2>
          <p className="text-[0.75rem] text-slate-400">Learn Smarter</p>
        </div>
      </NavLink>

      <nav className="flex-1 space-y-1.5 overflow-y-auto pr-2 custom-scrollbar">
        {navigationItems.map((item, idx) => (
          <div
            key={item.to}
            style={{
              opacity: 1,
              transform: 'translateX(0)',
              transitionDelay: `${idx * 50}ms`,
            }}
          >
            <NavLink
              to={item.to}
              end={item.end}
              onClick={closeSidebar}
              className={({ isActive }) =>
                [
                  'group flex items-center gap-3.5 rounded-[14px] px-4 py-3.5 text-[0.95rem] font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-[0_8px_16px_rgba(99,91,255,0.2)]'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 hover:translate-x-1',
                ].join(' ')
              }
            >
              <item.icon className="h-[22px] w-[22px] shrink-0" strokeWidth={2} />
              <span>{item.label}</span>
            </NavLink>
          </div>
        ))}
      </nav>

            <div className="mt-4 relative" ref={profileMenuRef}>
        <div 
          onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
          className="flex items-center gap-3 px-2 py-3 rounded-2xl hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 object-cover overflow-hidden">
            {user?.profileImage ? (
              <img src={user.profileImage} alt={user?.username} className="h-full w-full object-cover" />
            ) : (
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`} alt="avatar" className="h-full w-full object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user?.username || 'User'}
            </p>
            <p className="text-[0.75rem] text-slate-400">{isAdmin ? 'Administrator' : 'Student'}</p>
          </div>
          <ChevronDown className={`w-4 h-4 ml-auto text-slate-500 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
        </div>

        {isProfileMenuOpen && (
          <div className="absolute bottom-[calc(100%+0.5rem)] left-0 w-full rounded-2xl bg-slate-800 border border-slate-700 p-2 shadow-xl z-50">
            <button
              onClick={() => {
                setIsProfileMenuOpen(false);
                logout();
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
              <span>Log out</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FAFBFF] text-neutral-900">
      <ExamReminderManager />

      <div className="relative flex min-h-screen">
        <aside className="hidden w-[280px] shrink-0 lg:block">
          {sidebarContent}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <Header toggleSidebar={toggleSidebar} />
          <main ref={mainRef} className="flex-1 overflow-x-hidden overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-[1536px]">{children}</div>
          </main>
        </div>
      </div>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={closeSidebar}
          />
          <div className="relative flex h-full w-[85%] max-w-sm flex-col">
            <div className="absolute right-[-48px] top-4">
              <button
                type="button"
                onClick={closeSidebar}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white/20"
                aria-label="Close sidebar"
              >
                <X className="h-6 w-6" strokeWidth={2} />
              </button>
            </div>
            {sidebarContent}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={toggleSidebar}
        className="fixed bottom-6 left-6 z-40 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1A1C29] text-white shadow-xl shadow-slate-900/20 transition-all duration-200 hover:scale-105 lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu className="h-6 w-6" strokeWidth={2.2} />
      </button>
    </div>
  );
};

// Add custom scrollbar styles for the sidebar
const style = document.createElement('style');
style.textContent = `
  .custom-scrollbar::-webkit-scrollbar {
    width: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 4px;
  }
  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #475569;
  }
`;
document.head.appendChild(style);

function ChevronDown(props) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export default AppLayout;

