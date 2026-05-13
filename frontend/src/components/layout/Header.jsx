import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, Moon, Search, Sun } from 'lucide-react';
import moment from 'moment';
import notificationService from '../../services/notificationService';
import { useAuth } from '../../context/AuthContext';

const Header = ({ toggleSidebar }) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const response = await notificationService.getNotifications();
      setNotifications(response.data || []);
      setUnreadCount(response.unreadCount || 0);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchNotifications();
    const intervalId = window.setInterval(fetchNotifications, 30000);
    return () => window.clearInterval(intervalId);
  }, [fetchNotifications]);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!notificationRef.current?.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const handleOpenNotification = async (notification) => {
    try {
      if (!notification.readAt) {
        await notificationService.markRead(notification._id);
      }
    } finally {
      setIsNotificationOpen(false);
      fetchNotifications();
      if (notification.link) {
        navigate(notification.link);
      }
    }
  };

  const handleMarkAllRead = async () => {
    await notificationService.markAllRead();
    fetchNotifications();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAFBFF]">
      <div className="flex min-h-[90px] items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:hidden">
          <button
            onClick={toggleSidebar}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition-all duration-200 hover:bg-slate-50"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <div className="hidden flex-1 lg:block" />

        <div className="ml-auto flex items-center gap-4">
          <div className="relative hidden w-[300px] items-center md:flex">
            <Search className="absolute left-4 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search anything..."
              className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-700 shadow-sm transition-all placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="relative" ref={notificationRef}>
            <button
              onClick={() => setIsNotificationOpen((value) => !value)}
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-indigo-600"
              aria-label="Open notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[0.65rem] font-black text-white ring-2 ring-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {isNotificationOpen && (
              <div className="absolute right-0 top-[calc(100%+0.75rem)] w-[360px] overflow-hidden rounded-[24px] border border-slate-100 bg-white shadow-2xl shadow-slate-200/70">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <p className="text-base font-black text-slate-950">Notifications</p>
                    <p className="text-xs font-medium text-slate-400">{unreadCount} unread</p>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs font-black text-violet-600 hover:text-violet-800"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-[420px] overflow-y-auto p-2">
                  {notifications.length > 0 ? (
                    notifications.map((notification) => (
                      <button
                        key={notification._id}
                        onClick={() => handleOpenNotification(notification)}
                        className="flex w-full gap-3 rounded-[18px] px-3 py-3 text-left transition-colors hover:bg-violet-50"
                      >
                        <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${notification.readAt ? 'bg-slate-200' : 'bg-violet-500'}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-black text-slate-950">{notification.title}</p>
                          <p className="mt-1 line-clamp-2 text-sm font-medium leading-5 text-slate-500">
                            {notification.message}
                          </p>
                          <p className="mt-2 text-xs font-semibold text-slate-400">
                            {moment(notification.createdAt).fromNow()}
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-6 py-10 text-center">
                      <p className="text-sm font-black text-slate-900">No notifications yet</p>
                      <p className="mt-1 text-sm text-slate-400">Replies and new messages will appear here.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:bg-slate-50 hover:text-indigo-600"
            aria-label="Toggle dark mode"
          >
            {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
