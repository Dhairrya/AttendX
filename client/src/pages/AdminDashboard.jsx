import React, { useState, useEffect } from 'react';
import { SpotlightCard } from '../components/SpotlightCard';
import { BorderGlow } from '../components/BorderGlow';
import { AddUserModal } from '../components/AddUserModal';
import {
  ShieldCheck,
  Users,
  UserPlus,
  Trash2
} from 'lucide-react';

export const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [activeTab, setActiveTab] = useState('students');
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  useEffect(() => {
    fetch('/api/dashboard', {
      headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.students && Array.isArray(data.students)) {
          setStudents(data.students.map(s => ({
            id: s.id,
            name: s.name,
            roll: s.rollNumber || 'STD-000',
            email: s.email,
            dept: s.department || 'General',
            att: s.overallAttendance || 0,
            avatar: s.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          })));
        }
        if (data.teachers && Array.isArray(data.teachers)) {
          setTeachers(data.teachers.map(t => ({
            id: t.id,
            name: t.name,
            designation: t.designation || 'Faculty Member',
            dept: t.department || 'General',
            email: t.email,
            avatar: t.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
          })));
        }
      })
      .catch(() => {});
  }, []);

  const handleDeleteUser = async (userId, type) => {
    if (type === 'student') {
      setStudents(prev => prev.filter(s => s.id !== userId));
    } else {
      setTeachers(prev => prev.filter(t => t.id !== userId));
    }

    try {
      const token = localStorage.getItem('attendx_token');
      await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (err) {
      console.warn(err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Admin Title Banner */}
      <BorderGlow
        glowColor="280 80 60"
        colors={['#8b5cf6', '#ec4899', '#3b82f6']}
        borderRadius={28}
        className="w-full"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-6 h-6 text-purple-400" />
                <h1 className="text-2xl font-black tracking-tight text-white">
                  University Administration Hub
                </h1>
              </div>
              <p className="text-xs text-slate-300 mt-1 font-medium">
                Overall Campus Attendance Oversight & Governance
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsAddUserOpen(true)}
                className="flex items-center space-x-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-lg transition-all active:scale-95"
              >
                <UserPlus className="w-4 h-4" />
                <span>Add Student / Teacher</span>
              </button>
            </div>
          </div>
        </div>
      </BorderGlow>

      <AddUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onUserAdded={(newU) => {
          if (newU.role === 'teacher') {
            setTeachers(prev => [{
              id: newU.id,
              name: newU.name,
              designation: newU.designation || 'Assistant Professor',
              dept: newU.department || 'Computer Science',
              email: newU.email,
              avatar: newU.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80'
            }, ...prev]);
          } else {
            setStudents(prev => [{
              id: newU.id,
              name: newU.name,
              roll: newU.rollNumber || 'STD-100',
              email: newU.email,
              dept: newU.department || 'Computer Science',
              att: newU.overallAttendance || 0,
              avatar: newU.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
            }, ...prev]);
          }
        }}
      />

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <SpotlightCard spotlightColor="rgba(59, 130, 246, 0.06)">
          <span className="text-[11px] font-extrabold uppercase text-slate-400">Total Enrolled Students</span>
          <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{students.length} Students</p>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Campus Directory</p>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(168, 85, 247, 0.06)">
          <span className="text-[11px] font-extrabold uppercase text-slate-400">Faculty Professors</span>
          <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">{teachers.length} Professors</p>
          <p className="text-[10px] text-brand-500 font-semibold mt-1">Active Instructors</p>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.06)">
          <span className="text-[11px] font-extrabold uppercase text-slate-400">University Attendance Avg</span>
          <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">0%</p>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Live calculation ready</p>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(244, 63, 94, 0.06)">
          <span className="text-[11px] font-extrabold uppercase text-slate-400">At-Risk Alerts (&lt;75%)</span>
          <p className="text-3xl font-black text-rose-500 mt-1">
            {students.filter(s => s.att < 75 && s.att > 0).length} Students
          </p>
          <p className="text-[10px] text-slate-500 font-semibold mt-1">Threshold Monitoring</p>
        </SpotlightCard>
      </div>

      {/* Admin Roster Management */}
      <div className="neumorphic-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-3">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-purple-500" />
            <h3 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
              Campus User Account Governance Roster
            </h3>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveTab('students')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'students'
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              🎓 Students ({students.length})
            </button>
            <button
              onClick={() => setActiveTab('teachers')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'teachers'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              👨‍🏫 Teachers ({teachers.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'students' ? (
            students.length > 0 ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase text-[10px] font-bold">
                    <th className="py-3 px-3">Student Name</th>
                    <th className="py-3 px-3">Roll / ID</th>
                    <th className="py-3 px-3">Email Address</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3">Attendance</th>
                    <th className="py-3 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {students.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
                        <img src={s.avatar} alt={s.name} className="w-7 h-7 rounded-lg object-cover" />
                        <span>{s.name}</span>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-500">{s.roll}</td>
                      <td className="py-3 px-3 text-slate-500 font-mono">{s.email}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{s.dept}</td>
                      <td className={`py-3 px-3 font-black ${s.att < 75 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        {s.att}%
                      </td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => handleDeleteUser(s.id, 'student')}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-lg transition-colors"
                          title="Remove Student Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500 font-medium">
                No student accounts created yet.
              </div>
            )
          ) : (
            teachers.length > 0 ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase text-[10px] font-bold">
                    <th className="py-3 px-3">Faculty Name</th>
                    <th className="py-3 px-3">Designation</th>
                    <th className="py-3 px-3">Official Email</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {teachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-100 flex items-center space-x-2">
                        <img src={t.avatar} alt={t.name} className="w-7 h-7 rounded-lg object-cover" />
                        <span>{t.name}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-emerald-600 dark:text-emerald-400">{t.designation}</td>
                      <td className="py-3 px-3 text-slate-500 font-mono">{t.email}</td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">{t.dept}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => handleDeleteUser(t.id, 'teacher')}
                          className="p-1.5 bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white rounded-lg transition-colors"
                          title="Remove Teacher Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-12 text-center text-xs text-slate-500 font-medium">
                No faculty members registered yet.
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
