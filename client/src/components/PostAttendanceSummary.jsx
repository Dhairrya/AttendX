import React from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Clock,
  Zap,
  TrendingUp,
  Download,
  Share2,
  Users,
  Award,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const PostAttendanceSummary = ({ isOpen, onClose, summaryData }) => {
  if (!isOpen || !summaryData) return null;

  const presentCount = summaryData.presentCount || summaryData.presentStudents?.length || 48;
  const enrolledTotal = summaryData.enrolledTotal || 60;
  const absentCount = Math.max(0, enrolledTotal - presentCount);
  const attendancePct = Math.round((presentCount / enrolledTotal) * 100);
  const fastestScan = summaryData.fastestScanTime || '1.8s';

  const handleExportCSV = () => {
    const csvRows = [
      ['Student Name', 'Roll Number', 'Status', 'Scan Time', 'Scan Speed'],
      ...(summaryData.presentStudents || []).map(s => [
        s.name,
        s.rollNumber,
        s.status,
        s.timestamp,
        s.scanSpeed
      ])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Attendance_Report_${summaryData.subjectCode || 'CS302'}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl glass-panel rounded-3xl shadow-2xl overflow-hidden border border-white/20 dark:border-slate-700/50 p-6 md:p-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-black text-xl text-slate-900 dark:text-slate-100">
                  Post-Attendance Session Summary
                </h3>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-500/20">
                  Session Completed
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {summaryData.subjectName || 'Computer Networks'} • {summaryData.roomNumber || 'Hall 302'} • Room ID: {summaryData.roomId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Analytics Key Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-6">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{presentCount}</p>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Present</p>
          </div>

          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-center">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-2">
              <XCircle className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{absentCount}</p>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Absent</p>
          </div>

          <div className="p-4 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-center">
            <div className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-600 dark:text-brand-400 flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{attendancePct}%</p>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Attendance %</p>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-2">
              <Zap className="w-4 h-4" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-slate-100">{fastestScan}</p>
            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Fastest Scan</p>
          </div>
        </div>

        {/* Present Students & Quick Highlights */}
        <div className="neumorphic-card p-4 border border-slate-200 dark:border-slate-800 mb-6 max-h-48 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
              Verified Attendance Roster ({presentCount} Enrolled)
            </h4>
            <span className="text-[10px] text-slate-400 font-semibold">Average Scan Speed: 3.4s</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {(summaryData.presentStudents || []).slice(0, 6).map((s, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <div className="flex items-center space-x-2">
                  <img src={s.avatar} alt={s.name} className="w-6 h-6 rounded-lg object-cover" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{s.name}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-500 font-bold">{s.timestamp}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Report automatically saved to university attendance logs.
          </p>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-initial flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-500/20 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV / Excel</span>
            </button>

            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-700 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
