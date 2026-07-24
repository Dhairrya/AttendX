import React, { useState } from 'react';
import { useCourses } from '../context/CourseContext';
import { AddSubjectModal } from '../components/AddSubjectModal';
import { SpotlightCard } from '../components/SpotlightCard';
import { BookOpen, Clock, MapPin, Radio, Plus, Trash2 } from 'lucide-react';

export const ClassesPage = ({ onStartLiveRoom }) => {
  const { classesList, addClassItem, deleteClassItem } = useCourses();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Classes & Academic Courses
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Active course sections, hall assignments, and live attendance rooms
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Course / Subject</span>
        </button>
      </div>

      <AddSubjectModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubjectAdded={(newSubj) => addClassItem(newSubj)}
      />

      {classesList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {classesList.map(c => (
            <SpotlightCard key={c.id} spotlightColor="rgba(59, 130, 246, 0.06)">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
                    {c.code}
                  </span>
                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-bold text-slate-400">{c.enrolled || 0} Enrolled</span>
                    <button
                      onClick={() => deleteClassItem(c.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Delete Class Section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-slate-100">{c.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {c.dept} • {c.semester} • Instructor: {c.teacher}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-400 font-semibold">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-500" />
                      <span>{c.room}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{c.time}</span>
                    </span>
                  </div>

                  <button
                    onClick={() => onStartLiveRoom && onStartLiveRoom(c)}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all shadow-md shadow-emerald-500/20"
                  >
                    <Radio className="w-3.5 h-3.5 animate-pulse" />
                    <span>Live Room</span>
                  </button>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      ) : (
        <div className="neumorphic-card p-12 text-center space-y-4 border border-slate-200 dark:border-slate-800">
          <BookOpen className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">No classes created yet.</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">Click "Add New Course / Subject" to set up your first class section.</p>
        </div>
      )}
    </div>
  );
};
