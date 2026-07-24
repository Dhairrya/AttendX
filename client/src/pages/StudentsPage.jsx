import React, { useState, useEffect } from 'react';
import { AddUserModal } from '../components/AddUserModal';
import { SpotlightCard } from '../components/SpotlightCard';
import { Users, Search, UserPlus, Trash2 } from 'lucide-react';

export const StudentsPage = () => {
  const [query, setQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetch('/api/students', {
      headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.students && Array.isArray(data.students)) {
          const mapped = data.students.map(s => ({
            id: s.id,
            name: s.name,
            roll: s.rollNumber || 'STD-000',
            email: s.email,
            dept: s.department || 'General',
            att: s.overallAttendance || 0,
            avatar: s.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          }));
          setStudents(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const handleDeleteStudent = async (studentId) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
    try {
      const token = localStorage.getItem('attendx_token');
      await fetch(`/api/users/${studentId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.warn(err);
    }
  };

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    s.roll.toLowerCase().includes(query.toLowerCase()) ||
    s.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Enrolled Students Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage student profiles, credentials, roll numbers & attendance eligibility
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search name, email or roll..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold focus:outline-none"
            />
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all shrink-0 active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onUserAdded={(newU) => {
          setStudents(prev => [{
            id: newU.id,
            name: newU.name,
            roll: newU.rollNumber || 'STD-100',
            email: newU.email,
            dept: newU.department || 'Computer Science',
            att: newU.overallAttendance || 0,
            avatar: newU.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          }, ...prev]);
        }}
      />

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <SpotlightCard key={s.id} spotlightColor="rgba(59, 130, 246, 0.06)">
              <div className="flex items-start space-x-4">
                <img src={s.avatar} alt={s.name} className="w-12 h-12 rounded-2xl object-cover ring-2 ring-brand-500/30 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100 truncate">{s.name}</h4>
                    <button
                      onClick={() => handleDeleteStudent(s.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      title="Remove Student Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs font-mono text-brand-600 dark:text-brand-400 font-bold">{s.roll}</p>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{s.email}</p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                    <span className="text-slate-500 font-medium">{s.dept}</span>
                    <span className={`font-black ${s.att < 75 ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {s.att}% Att.
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      ) : (
        <div className="neumorphic-card p-12 text-center space-y-4 border border-slate-200 dark:border-slate-800">
          <Users className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">No students enrolled.</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">Click "Add Student" to create a new student account.</p>
        </div>
      )}
    </div>
  );
};
