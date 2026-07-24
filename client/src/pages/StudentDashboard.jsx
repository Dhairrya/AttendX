import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { SpotlightCard } from '../components/SpotlightCard';
import { BorderGlow } from '../components/BorderGlow';
import {
  QrCode,
  Calendar,
  CheckCircle2,
  Clock,
  BookOpen,
  TrendingUp,
  User
} from 'lucide-react';

import { EditProfileModal } from '../components/EditProfileModal';
import { useCourses } from '../context/CourseContext';

export const StudentDashboard = ({ onOpenScanner }) => {
  const { user } = useAuth();
  const { classesList } = useCourses();
  const [recentAtt, setRecentAtt] = useState([]);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  useEffect(() => {
    fetch('/api/dashboard', {
      headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.recentAttendance && Array.isArray(data.recentAttendance)) setRecentAtt(data.recentAttendance);
      })
      .catch(() => {});
  }, []);

  const overallPct = user?.overallAttendance || 0;
  const nextClass = classesList.length > 0 ? classesList[0] : null;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero Welcome Banner */}
      <BorderGlow
        glowColor="220 90 60"
        colors={['#2563eb', '#3b82f6', '#6366f1']}
        borderRadius={28}
        className="w-full"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-blue-600 to-indigo-700 text-white p-6 sm:p-8 shadow-xl shadow-brand-500/20">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={user?.name || 'Student'}
                className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/30 shadow-md"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-black tracking-tight text-white">
                    Welcome back, {user?.name || 'Student'}!
                  </h1>
                  <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase bg-white/20 text-white rounded-full backdrop-blur-xs">
                    {user?.rollNumber || 'ID-000'}
                  </span>
                </div>
                <p className="text-xs text-blue-100 mt-1 font-medium">
                  {user?.department || 'General'} • {user?.semester || 'Academic Portal'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <button
                onClick={() => setIsEditProfileOpen(true)}
                className="flex items-center space-x-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-xs backdrop-blur-md border border-white/20 transition-all active:scale-95"
              >
                <User className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={onOpenScanner}
                className="flex items-center space-x-2.5 px-6 py-3 bg-white text-brand-600 hover:bg-blue-50 rounded-2xl font-extrabold text-sm shadow-lg shadow-black/10 transition-all hover:scale-105 active:scale-95 shrink-0"
              >
                <QrCode className="w-5 h-5 text-brand-600" />
                <span>Scan Attendance QR</span>
              </button>
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        </div>
      </BorderGlow>

      <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />

      {/* Metrics Row with SpotlightCard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SpotlightCard spotlightColor="rgba(59, 130, 246, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Overall Attendance
              </span>
              <div className="flex items-baseline space-x-2 mt-1">
                <span className="text-3xl font-black text-slate-900 dark:text-slate-100">{overallPct}%</span>
                {overallPct > 0 && (
                  <span className="text-xs font-bold text-emerald-500 flex items-center">
                    <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> Tracked
                  </span>
                )}
              </div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                {overallPct >= 75 ? 'Above mandatory threshold' : 'No records logged'}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-black text-base ring-4 ring-brand-500/20">
              {overallPct}%
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Attended Classes
              </span>
              <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{recentAtt.filter(r => r.status === 'Present').length} Sessions</p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                Current Term Total
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Next Upcoming Class
              </span>
              <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                {nextClass ? nextClass.name : 'No classes scheduled'}
              </p>
              <p className="text-[11px] font-semibold text-brand-600 dark:text-brand-400 mt-0.5">
                {nextClass ? `${nextClass.time} • ${nextClass.room}` : 'All caught up'}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Clock className="w-7 h-7" />
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Main Grid: Today's Classes + Recent Attendance History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-6 neumorphic-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-brand-500" />
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                Today's Class Schedule
              </h3>
            </div>
          </div>

          {classesList.length > 0 ? (
            <div className="space-y-3">
              {classesList.map((cls, idx) => (
                <div
                  key={cls.id || idx}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">{cls.code}</span>
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{cls.name}</h4>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {cls.time} • {cls.room} • {cls.teacher}
                    </p>
                  </div>

                  {idx === 0 ? (
                    <button
                      onClick={onOpenScanner}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-500/20 hover:bg-emerald-600 transition-all"
                    >
                      Join Live
                    </button>
                  ) : (
                    <span className="px-3 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-700/70 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                      Scheduled
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 font-medium">
              No classes scheduled today.
            </div>
          )}
        </div>

        {/* Recent Attendance Log */}
        <div className="lg:col-span-6 neumorphic-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-emerald-500" />
              <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                Recent Attendance History
              </h3>
            </div>
          </div>

          {recentAtt.length > 0 ? (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {recentAtt.map((rec, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="font-bold text-xs text-slate-800 dark:text-slate-200">{rec.subject}</p>
                      <span className="text-[10px] text-slate-400">{rec.room}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {rec.date} at {rec.time}
                    </p>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold ${
                      rec.status === 'Present'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-slate-500 font-medium">
              No attendance records available.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
