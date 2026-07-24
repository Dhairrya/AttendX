import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export const SettingsPage = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
          Account & System Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage user preferences, institutional security, and dynamic QR encryption parameters
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 neumorphic-card p-6 border border-slate-200 dark:border-slate-800 space-y-6">
          <div className="flex items-center space-x-4">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
              alt={user?.name || 'User Profile'}
              className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500/30"
            />
            <div>
              <h3 className="font-extrabold text-lg text-slate-900 dark:text-slate-100">{user?.name || 'Account User'}</h3>
              <p className="text-xs text-slate-500">{user?.email} • {user?.role?.toUpperCase() || 'USER'}</p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Theme Interface</p>
                <p className="text-[11px] text-slate-500">Toggle between Light and Dark visual modes</p>
              </div>
              <button
                onClick={toggleTheme}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center space-x-2 text-slate-800 dark:text-slate-200"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">20-Second Dynamic QR Rotation</p>
                <p className="text-[11px] text-slate-500">Prevent proxy attendance scans with dynamic cryptographic salts</p>
              </div>
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 font-bold text-xs rounded-lg">
                Enabled
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Multiple Device Login Lock</p>
                <p className="text-[11px] text-slate-500">Restricts attendance marking to verified student device hardware</p>
              </div>
              <span className="px-2.5 py-1 bg-brand-500/10 text-brand-600 font-bold text-xs rounded-lg">
                Enforced
              </span>
            </div>
          </div>
        </div>

        <div className="md:col-span-4 neumorphic-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 dark:text-slate-100">
            System Information
          </h4>
          <div className="space-y-2 text-xs text-slate-500">
            <p><span className="font-semibold text-slate-700 dark:text-slate-300">Version:</span> AttendX v2.4.0 (Production Starter)</p>
            <p><span className="font-semibold text-slate-700 dark:text-slate-300">Database Engine:</span> Dynamic Hybrid Store</p>
            <p><span className="font-semibold text-slate-700 dark:text-slate-300">Realtime Socket:</span> Socket.IO Active</p>
            <p><span className="font-semibold text-slate-700 dark:text-slate-300">QR Crypto Algorithm:</span> AES-Salt 20s</p>
          </div>
        </div>
      </div>
    </div>
  );
};
