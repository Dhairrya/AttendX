import React, { useState, useEffect } from 'react';
import { AddUserModal } from '../components/AddUserModal';
import { SpotlightCard } from '../components/SpotlightCard';
import { UserPlus, Trash2 } from 'lucide-react';

export const TeachersPage = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [teachers, setTeachers] = useState([]);

  useEffect(() => {
    fetch('/api/teachers', {
      headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.teachers && Array.isArray(data.teachers)) {
          const mapped = data.teachers.map(t => ({
            id: t.id,
            name: t.name,
            title: t.designation || 'Faculty Member',
            dept: t.department || 'General',
            email: t.email,
            courses: t.coursesCount || 0,
            avatar: t.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
          }));
          setTeachers(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleDeleteTeacher = async (teacherId) => {
    setTeachers(prev => prev.filter(t => t.id !== teacherId));
    try {
      const token = localStorage.getItem('attendx_token');
      await fetch(`/api/users/${teacherId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.warn(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Faculty & Professor Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Professors, instructors, and department heads across all faculties
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all shrink-0 active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Faculty Member</span>
        </button>
      </div>

      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onUserAdded={(newU) => {
          setTeachers(prev => [{
            id: newU.id,
            name: newU.name,
            title: newU.designation || 'Assistant Professor',
            dept: newU.department || 'Computer Science',
            email: newU.email,
            courses: 0,
            avatar: newU.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
          }, ...prev]);
        }}
      />

      {teachers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {teachers.map((t) => (
            <SpotlightCard key={t.id} spotlightColor="rgba(16, 185, 129, 0.06)">
              <div className="flex items-start space-x-4">
                <img src={t.avatar} alt={t.name} className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500/30 shrink-0" />
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100 truncate">{t.name}</h3>
                    <button
                      onClick={() => handleDeleteTeacher(t.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Remove Teacher Account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">{t.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.dept} • {t.courses} Active Courses</p>
                  <p className="text-[11px] text-slate-400 font-mono pt-2 truncate">{t.email}</p>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      ) : (
        <div className="neumorphic-card p-12 text-center space-y-4 border border-slate-200 dark:border-slate-800">
          <UserPlus className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">No faculty members added yet.</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">Click "Add Faculty Member" to register a new instructor profile.</p>
        </div>
      )}
    </div>
  );
};
