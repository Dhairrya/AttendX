import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { StaggeredMenu } from './StaggeredMenu';
import {
  Bell,
  Sun,
  Moon,
  QrCode,
  Sparkles,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Menu
} from 'lucide-react';

import { EditProfileModal } from './EditProfileModal';

export const Navbar = ({ onOpenScanner, onStartLiveRoom }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isStaggeredOpen, setIsStaggeredOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const notifications = [];

  const rawMenuItems = [
    { label: 'Dashboard', ariaLabel: 'Go to dashboard', link: '/dashboard', roles: ['student', 'teacher', 'admin'] },
    { label: 'Live Attendance', ariaLabel: 'Launch live room', link: '/live-room', roles: ['teacher', 'admin'] },
    { label: 'Classes & Courses', ariaLabel: 'View courses', link: '/classes', roles: ['student', 'teacher', 'admin'] },
    { label: 'Analytics & Heatmaps', ariaLabel: 'View analytics', link: '/analytics', roles: ['student', 'teacher', 'admin'] },
    { label: 'Reports & Compliance', ariaLabel: 'View reports', link: '/reports', roles: ['student', 'teacher', 'admin'] },
    { label: 'Student Directory', ariaLabel: 'View students', link: '/students', roles: ['teacher', 'admin'] },
    { label: 'Faculty Roster', ariaLabel: 'View faculty', link: '/teachers', roles: ['admin'] },
    { label: 'Settings', ariaLabel: 'Settings', link: '/settings', roles: ['student', 'teacher', 'admin'] }
  ];

  const menuItems = rawMenuItems.filter(it => it.roles.includes(user?.role || 'student'));

  const socialItems = [];

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-nav px-4 lg:px-8 py-3.5 flex items-center justify-between transition-all">
        {/* Brand & Tagline - Clicking logo triggers StaggeredMenu */}
        <div
          onClick={() => setIsStaggeredOpen(!isStaggeredOpen)}
          className="flex items-center space-x-3 cursor-pointer group select-none"
          title="Click logo to open Staggered Feature Menu"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 active:scale-95 transition-transform">
            <span className="font-black text-xl tracking-tighter text-white drop-shadow-sm">X</span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 via-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-300 bg-clip-text text-transparent group-hover:opacity-80 transition-opacity">
                AttendX
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-brand-500/10 text-brand-600 dark:text-brand-400 rounded-full border border-brand-500/20 group-hover:bg-brand-500/20 transition-colors">
                MENU
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:block">
              Smart University Attendance Platform
            </p>
          </div>
        </div>

        {/* Quick Action Center */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {user?.role === 'student' && (
            <button
              onClick={onOpenScanner}
              className="flex items-center space-x-2 bg-gradient-to-r from-brand-600 to-blue-600 hover:from-brand-700 hover:to-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-brand-500/25 hover:shadow-lg transition-all active:scale-95"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden sm:inline">Quick Scan</span>
            </button>
          )}

          {user?.role === 'teacher' && (
            <button
              onClick={onStartLiveRoom}
              className="flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md shadow-emerald-500/25 hover:shadow-lg transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Start Live Room</span>
            </button>
          )}

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900 animate-ping"></span>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 glass-panel rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-700/80">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">Notifications</h4>
                  <span className="text-xs text-brand-600 dark:text-brand-400 font-semibold cursor-pointer">Mark all as read</span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto mt-2">
                  {notifications.length > 0 ? (
                    notifications.map(n => (
                      <div key={n.id} className="py-3 flex items-start space-x-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl px-2 transition-colors cursor-pointer">
                        <n.icon className={`w-5 h-5 ${n.color} shrink-0 mt-0.5`} />
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{n.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.desc}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 font-medium">
                      No notifications.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile & Role Indicator */}
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center space-x-3 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={user?.name}
                className="w-9 h-9 rounded-xl object-cover ring-2 ring-brand-500/30"
              />
              <div className="text-left hidden md:block">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">{user?.name}</p>
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 capitalize">
                  {user?.role} • {user?.department || 'CSE'}
                </span>
              </div>
            </button>

            {showProfileMenu && (
              <div className="absolute right-0 mt-3 w-56 glass-panel rounded-2xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                </div>
                <div className="py-1">
                  <div
                    onClick={() => {
                      setShowProfileMenu(false);
                      setIsEditProfileOpen(true);
                    }}
                    className="flex items-center space-x-2 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                  >
                    <User className="w-4 h-4 text-brand-500" />
                    <span>Edit Profile Details</span>
                  </div>
                  <div className="flex items-center space-x-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>Security & Verification</span>
                  </div>
                </div>
                <div className="pt-1 border-t border-slate-200 dark:border-slate-700">
                  <button
                    onClick={logout}
                    className="w-full flex items-center space-x-2 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* React Bits StaggeredMenu Overlay Component */}
      <StaggeredMenu
        position="left"
        items={menuItems}
        socialItems={socialItems}
        displaySocials={true}
        displayItemNumbering={true}
        colors={['#1e293b', '#2563eb']}
        accentColor="#3b82f6"
        isOpenControlled={isStaggeredOpen}
        onToggle={(val) => setIsStaggeredOpen(val)}
      />
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />
    </>
  );
};
