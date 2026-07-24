import React from 'react';
import { BarChart3 } from 'lucide-react';

export const AnalyticsPage = () => {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Attendance Analytics & Heatmaps
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Realtime institutional attendance intelligence, trend analysis, and department comparisons
          </p>
        </div>
      </div>

      <div className="neumorphic-card p-12 text-center space-y-4 border border-slate-200 dark:border-slate-800">
        <BarChart3 className="w-12 h-12 text-slate-400 mx-auto" />
        <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">No analytics data available yet.</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">Analytical charts and heatmaps will populate automatically as attendance sessions are recorded across departments.</p>
      </div>
    </div>
  );
};
