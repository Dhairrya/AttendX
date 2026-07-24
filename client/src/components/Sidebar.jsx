import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CalendarCheck,
  BookOpen,
  Users,
  GraduationCap,
  BarChart3,
  FileText,
  Bell,
  Settings,
  Radio
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  const role = user?.role || 'student';

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['student', 'teacher', 'admin'] },
    { label: 'Live Attendance', path: '/live-room', icon: Radio, roles: ['teacher', 'admin'], highlight: true },
    { label: 'Attendance', path: '/attendance', icon: CalendarCheck, roles: ['student', 'teacher', 'admin'] },
    { label: 'Classes & Courses', path: '/classes', icon: BookOpen, roles: ['student', 'teacher', 'admin'] },
    { label: 'Students', path: '/students', icon: Users, roles: ['teacher', 'admin'] },
    { label: 'Faculty & Teachers', path: '/teachers', icon: GraduationCap, roles: ['admin'] },
    { label: 'Analytics & Heatmaps', path: '/analytics', icon: BarChart3, roles: ['student', 'teacher', 'admin'] },
    { label: 'Reports & Export', path: '/reports', icon: FileText, roles: ['teacher', 'admin'] },
    { label: 'Notifications', path: '/notifications', icon: Bell, roles: ['student', 'teacher', 'admin'] },
    { label: 'Settings', path: '/settings', icon: Settings, roles: ['student', 'teacher', 'admin'] },
  ];

  const filteredItems = navItems.filter(item => item.roles.includes(role));

  return (
    <aside className="w-64 shrink-0 glass-panel min-h-[calc(100vh-4.5rem)] hidden md:block p-4 border-r border-slate-200/80 dark:border-slate-800/80">
      <div className="space-y-6">
        <div>
          <p className="px-3 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
            Main Menu
          </p>
          <nav className="space-y-1.5">
            {filteredItems.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-600 to-blue-600 text-white shadow-md shadow-brand-500/20 font-bold'
                      : item.highlight
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 font-bold border border-emerald-500/20'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* System Info Banner */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-brand-500/10 via-blue-500/5 to-indigo-500/10 border border-brand-500/20">
          <div className="flex items-center space-x-2 text-brand-600 dark:text-brand-400 font-bold text-xs">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Smart QR Crypto Sync</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
            QR refresh engine updates payload every 20s to eliminate proxy scans.
          </p>
        </div>
      </div>
    </aside>
  );
};
