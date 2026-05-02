import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleProfileMenu = () => {
    setIsProfileMenuOpen((currentValue) => !currentValue);
  };

  const handleLogout = () => {
    setIsProfileMenuOpen(false);
    logout();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#edf0f8] bg-white">
      <div className="flex min-h-[84px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          onClick={toggleSidebar}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-all duration-200 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Toggle sidebar"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="ml-auto flex items-center gap-4">
          <div ref={profileMenuRef} className="relative">
            <button
              type="button"
              onClick={toggleProfileMenu}
              aria-haspopup="menu"
              aria-expanded={isProfileMenuOpen}
              className={`flex items-center gap-3 rounded-2xl border border-transparent px-2 py-2 text-left transition-all duration-200 ${
                isProfileMenuOpen ? 'bg-slate-50' : 'hover:bg-slate-50'
              }`}
            >
              {user?.profileImage ? (
                <img
                  src={user.profileImage}
                  alt={user?.username || 'User'}
                  className="h-11 w-11 rounded-full object-cover transition-all duration-200"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#6d4dff] to-[#5b4df7] text-white transition-all duration-200">
                  <User size={18} strokeWidth={2.5} />
                </div>
              )}

              <div className="hidden min-w-0 flex-col sm:flex">
                <p className="truncate text-[1rem] font-semibold leading-none text-slate-900">
                  {user?.username || 'User'}
                </p>
                <p className="mt-1 truncate text-[0.9rem] leading-none text-slate-500">
                  {user?.email || 'user@example.com'}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden shrink-0 text-slate-400 transition-transform duration-200 sm:block ${
                  isProfileMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isProfileMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-[calc(100%+0.6rem)] z-50 min-w-[14rem] overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 p-2 shadow-2xl shadow-slate-200/50 backdrop-blur-xl"
              >
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <User size={16} strokeWidth={2.2} />
                  <span>Profile Settings</span>
                </Link>
                <div className="my-1.5 border-t border-slate-100" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-rose-50 hover:text-rose-700"
                >
                  <LogOut size={16} strokeWidth={2.2} />
                  <span>Log out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
