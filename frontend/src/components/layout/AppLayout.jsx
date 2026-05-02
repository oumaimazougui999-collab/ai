import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  FileText,
  LayoutDashboard,
  Menu,
  Shield,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import Header from './Header';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../common/BrandLogo';
import ExamReminderManager from './ExamReminderManager';

const AppLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();
  const mainRef = useRef(null);

  const isAdmin = user?.role === 'admin';

  const navigationItems = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: Shield, end: true },
        { to: '/admin/users', label: 'Users', icon: Users },
        { to: '/profile', label: 'Profile', icon: User },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/documents', label: 'Documents', icon: FileText },
        { to: '/flashcards', label: 'Flashcards', icon: BookOpen },
        { to: '/calendar', label: 'Calendar', icon: CalendarDays },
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
    <div className="flex h-full flex-col rounded-none border-r border-[#edf0f8] bg-[linear-gradient(180deg,#ffffff_0%,#fbfcff_100%)] px-6 py-7">
      <NavLink
        to={isAdmin ? '/admin' : '/dashboard'}
        end
        onClick={closeSidebar}
        className="mb-9 flex items-center gap-4 rounded-2xl transition-all duration-200 focus:outline-none"
      >
        <BrandLogo />
      </NavLink>

      <div className="mb-6 rounded-[24px] border border-[#e7e4fb] bg-[linear-gradient(135deg,#ffffff_0%,#f6f3ff_58%,#edf4ff_100%)] px-5 py-4 shadow-[0_14px_30px_rgba(91,76,246,0.08)]">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.28em] text-[#7b6dd8]">
          Account
        </p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6d72ff] to-[#5a3ff2] text-sm font-semibold text-white shadow-[0_12px_24px_rgba(91,76,246,0.20)]">
            {(user?.username || 'User').slice(0, 2).toUpperCase()}
          </div>
          <p className="truncate text-[1rem] font-semibold leading-tight text-slate-950">
            {user?.username || 'User'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-2.5">
        {navigationItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={closeSidebar}
            className={({ isActive }) =>
              [
                'group flex items-center gap-3 rounded-[18px] px-4 py-3.5 text-[1rem] font-medium transition-all duration-200',
                isActive
                  ? 'bg-gradient-to-r from-[#4f46e5] to-[#6d4dff] text-white shadow-[0_16px_35px_rgba(99,91,255,0.30)]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              ].join(' ')
            }
          >
            <item.icon className="h-5 w-5 shrink-0" strokeWidth={2.2} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {!isAdmin && (
        <div className="mt-6 rounded-[28px] bg-[linear-gradient(180deg,#f5f7ff_0%,#eef2ff_100%)] p-5 shadow-[0_18px_45px_rgba(99,91,255,0.08)]">
          <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <TrendingUp className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <p className="text-[1.65rem] font-semibold tracking-[-0.04em] text-slate-950">Keep learning!</p>
          <p className="mt-2 text-[0.98rem] leading-7 text-slate-600">
            You&apos;re doing great.
            <br />
            Consistency is the key!
          </p>
          <div className="mt-5 h-24 rounded-[22px] p-2">
            <svg viewBox="0 0 210 56" className="h-full w-full" fill="none" aria-hidden="true">
              <path
                d="M6 46C24 18 43 18 61 34C79 50 95 15 113 21C131 27 143 48 163 34C183 20 188 22 204 8"
                stroke="url(#sidebarLine)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="204" cy="8" r="5" fill="#7c3aed" />
              <defs>
                <linearGradient id="sidebarLine" x1="6" y1="46" x2="204" y2="8" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#6366f1" />
                  <stop offset="1" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      )}

    </div>
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f5f7fb_0%,#f2f5fb_55%,#f6f8fc_100%)] text-neutral-900">
      <ExamReminderManager />

      <div className="relative flex min-h-screen">
        <aside className="hidden w-[296px] shrink-0 lg:block">
          {sidebarContent}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <Header toggleSidebar={toggleSidebar} />
          <main ref={mainRef} className="flex-1 overflow-x-hidden overflow-y-auto px-4 py-5 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-[1320px]">{children}</div>
          </main>
        </div>
      </div>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar overlay"
            className="absolute inset-0 bg-slate-950/35 backdrop-blur-sm"
            onClick={closeSidebar}
          />
          <div className="relative flex h-full w-[88%] max-w-sm flex-col p-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={closeSidebar}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-700 shadow-lg transition-all hover:bg-slate-50"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" strokeWidth={2.2} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={toggleSidebar}
        className="fixed bottom-6 left-6 z-40 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-lg shadow-slate-200/50 transition-all duration-200 hover:bg-slate-50 hover:shadow-xl lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu className="h-5 w-5" strokeWidth={2.2} />
      </button>
    </div>
  );
};

export default AppLayout;
