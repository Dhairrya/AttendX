import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SpotlightCard } from '../components/SpotlightCard';
import { BorderGlow } from '../components/BorderGlow';
import {
  FileText,
  Download,
  Printer,
  Filter,
  CheckCircle2,
  BookOpen,
  Award
} from 'lucide-react';

export const ReportsPage = () => {
  const { user } = useAuth();
  const [filterType, setFilterType] = useState('weekly');
  const [selectedDept, setSelectedDept] = useState('All');

  const weeklyData = [];
  const monthlyData = [];
  const semesterSubjects = [];

  const handleExportCSV = () => {
    const csvRows = [
      ['Subject Code', 'Subject Name', 'Instructor', 'Attended Lectures', 'Total Lectures', 'Attendance %', 'Status']
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `AttendX_${user?.name || 'User'}_Attendance_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <BorderGlow
        glowColor="220 90 60"
        colors={['#2563eb', '#3b82f6', '#8b5cf6']}
        borderRadius={28}
        className="w-full"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 via-blue-600 to-indigo-700 text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <FileText className="w-6 h-6 text-blue-200" />
                <h1 className="text-2xl font-black tracking-tight text-white">
                  {user?.role === 'student' ? 'Personal Attendance Analytics & Report' : 'Institutional Attendance Compliance Hub'}
                </h1>
              </div>
              <p className="text-xs text-blue-100 mt-1 font-medium">
                {user?.role === 'student'
                  ? `Weekly, Monthly & Semester Report for ${user?.name || 'Student'}`
                  : 'Generate, filter, and export semester attendance compliance documents'}
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white text-brand-600 hover:bg-blue-50 text-xs font-extrabold shadow-lg transition-all active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>Export Report CSV</span>
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold backdrop-blur-md border border-white/20 transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print PDF</span>
              </button>
            </div>
          </div>
        </div>
      </BorderGlow>

      {/* Metrics Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SpotlightCard spotlightColor="rgba(59, 130, 246, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase text-slate-400">Total Classes Held</span>
              <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">0 Lectures</p>
              <p className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold mt-0.5">Current Semester</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(16, 185, 129, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase text-slate-400">Classes Attended</span>
              <p className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">0 Attended</p>
              <p className="text-[10px] text-slate-500 font-semibold mt-0.5">0 Absences</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(99, 102, 241, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase text-slate-400">Overall Attendance %</span>
              <p className="text-3xl font-black text-brand-600 dark:text-brand-400 mt-1">0%</p>
              <p className="text-[10px] text-slate-500 font-semibold mt-0.5">Live tracking ready</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-black text-sm">
              0%
            </div>
          </div>
        </SpotlightCard>

        <SpotlightCard spotlightColor="rgba(245, 158, 11, 0.06)">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-extrabold uppercase text-slate-400">Exam Eligibility</span>
              <p className="text-lg font-black text-slate-700 dark:text-slate-300 mt-1">Pending Records</p>
              <p className="text-[10px] text-slate-500 mt-0.5">No Holds</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Filter Bar & Tabs */}
      <div className="neumorphic-card p-4 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold text-slate-500 mr-2">Report View:</span>
          {[
            { id: 'weekly', label: '📅 Weekly Log' },
            { id: 'monthly', label: '🗓️ Monthly Breakdown' },
            { id: 'semester', label: '🎓 Semester Subject Breakdown' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filterType === tab.id
                  ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="font-semibold text-slate-500">Semester:</span>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="All">Semester 1 (Current)</option>
          </select>
        </div>
      </div>

      {/* Tab Content */}
      <div className="neumorphic-card p-12 text-center space-y-4 border border-slate-200 dark:border-slate-800">
        <FileText className="w-12 h-12 text-slate-400 mx-auto" />
        <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">No attendance records available for reporting.</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">Attendance records will automatically appear here once classes and live room sessions are completed.</p>
      </div>
    </div>
  );
};
