import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCourses } from '../context/CourseContext';
import { SpotlightCard } from '../components/SpotlightCard';
import { BorderGlow } from '../components/BorderGlow';
import { AddSubjectModal } from '../components/AddSubjectModal';
import { EditProfileModal } from '../components/EditProfileModal';
import {
  BookOpen,
  Users,
  Clock,
  Radio,
  TrendingUp,
  Plus,
  Trash2,
  User
} from 'lucide-react';

export const TeacherDashboard = ({ onStartLiveRoom }) => {
  const { user } = useAuth();
  const { classesList, addClassItem, deleteClassItem } = useCourses();
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const totalEnrolled = classesList.reduce((acc, c) => acc + (c.enrolled || 0), 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Hero Welcome Banner */}
      <BorderGlow
        glowColor="160 80 60"
        colors={['#10b981', '#14b8a6', '#06b6d4']}
        borderRadius={28}
        className="w-full"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-6 sm:p-8 shadow-xl shadow-emerald-500/20">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <img
                src={user?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'}
                alt={user?.name || 'Faculty Member'}
                className="w-16 h-16 rounded-2xl object-cover ring-4 ring-white/30 shadow-md"
              />
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-2xl font-black tracking-tight text-white">
                    Welcome, {user?.name || 'Faculty Member'}!
                  </h1>
                  <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase bg-white/20 text-white rounded-full backdrop-blur-xs">
                    {user?.designation || 'Professor'}
                  </span>
                </div>
                <p className="text-xs text-teal-100 mt-1 font-medium">
                  {user?.department || 'General'} • {classesList.length} Active Courses in Timetable
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={() => setIsEditProfileOpen(true)}
                className="flex items-center space-x-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-xs backdrop-blur-md border border-white/20 transition-all active:scale-95"
              >
                <User className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={() => setIsAddSubjectOpen(true)}
                className="flex items-center space-x-2 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl font-bold text-xs backdrop-blur-md border border-white/20 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add Department Subject</span>
              </button>

              {classesList.length > 0 && (
                <button
                  onClick={() => onStartLiveRoom && onStartLiveRoom(classesList[0])}
                  className="flex items-center space-x-2.5 px-6 py-3 bg-white text-emerald-700 hover:bg-teal-50 rounded-2xl font-extrabold text-sm shadow-lg shadow-black/10 transition-all hover:scale-105 active:scale-95"
                >
                  <Radio className="w-5 h-5 text-emerald-600 animate-pulse" />
                  <span>Launch Live Attendance Room</span>
                </button>
              )}
            </div>
          </div>
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        </div>
      </BorderGlow>

      <AddSubjectModal
        isOpen={isAddSubjectOpen}
        onClose={() => setIsAddSubjectOpen(false)}
        onSubjectAdded={(newSubj) => addClassItem(newSubj)}
      />

      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <SpotlightCard spotlightColor="rgba(59, 130, 246, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Total Enrolled</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{totalEnrolled} Students</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Across {classesList.length} courses</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Average Attendance</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
                {classesList.length > 0 ? '0%' : '0%'}
              </p>
              <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Live calculation ready</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Active Courses</span>
              <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">{classesList.length} Classes</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Live Timetable Sync</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Today's Lectures & Instant Launch Grid */}
      <div className="neumorphic-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-emerald-500" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
              Department Lectures & Live Attendance Launch Pad
            </h3>
          </div>
        </div>

        {classesList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {classesList.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between space-y-4 hover:border-emerald-500/40 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">{c.code}</span>
                    <div className="flex items-center space-x-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                        {c.enrolled || 0} Students
                      </span>
                      <button
                        onClick={() => deleteClassItem(c.id)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        title="Delete Class"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 group-hover:text-emerald-500 transition-colors">
                    {c.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {c.room} • {c.time}
                  </p>
                </div>

                <button
                  onClick={() => onStartLiveRoom && onStartLiveRoom(c)}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                >
                  <Radio className="w-4 h-4 animate-pulse" />
                  <span>Start Live Attendance Room</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-slate-500 font-medium">
            No classes scheduled today. Click "Add Department Subject" to set up your first course.
          </div>
        )}
      </div>
    </div>
  );
};
