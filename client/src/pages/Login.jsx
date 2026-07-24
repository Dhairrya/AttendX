import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Grainient from '../components/Grainient';
import { BorderGlow } from '../components/BorderGlow';
import {
  Mail,
  Lock,
  LogIn,
  ShieldCheck,
  GraduationCap,
  UserCheck
} from 'lucide-react';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [activeRole, setActiveRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const roleConfigs = {
    student: {
      title: 'Student Portal Sign-In',
      subtitle: 'Access your attendance analytics, timetable & mobile QR check-in',
      inputLabel: 'Roll Number or University Email',
      placeholder: 'e.g. alex@university.edu',
      glowColor: '220 90 60',
      colors: ['#2563eb', '#3b82f6', '#6366f1'],
      icon: GraduationCap,
      badgeColor: 'bg-brand-500/10 text-brand-600 dark:text-brand-400 border-brand-500/20'
    },
    teacher: {
      title: 'Faculty & Instructor Sign-In',
      subtitle: 'Launch dynamic QR live rooms & manage course schedules',
      inputLabel: 'Faculty Employee ID or Official Email',
      placeholder: 'e.g. sarah.jenkins@university.edu',
      glowColor: '160 80 60',
      colors: ['#10b981', '#14b8a6', '#06b6d4'],
      icon: UserCheck,
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
    },
    admin: {
      title: 'University Admin Sign-In',
      subtitle: 'Campus-wide attendance governance, reports & department management',
      inputLabel: 'Administrator Email or Master ID',
      placeholder: 'e.g. admin@university.edu',
      glowColor: '280 80 60',
      colors: ['#8b5cf6', '#ec4899', '#3b82f6'],
      icon: ShieldCheck,
      badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
    }
  };

  const currentConfig = roleConfigs[activeRole];

  const handleRoleTabChange = (role) => {
    setActiveRole(role);
    setEmail('');
    setPassword('');
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await login(email, password);
    setLoading(false);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.message || 'Invalid email or password.');
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-center items-center p-4 sm:p-6 bg-slatebg dark:bg-darkbg text-slate-900 dark:text-slate-100 transition-colors bg-dot-grid overflow-hidden">
      {/* React Bits Grainient WebGL Animated Background */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-35 dark:opacity-20 transition-opacity">
        <Grainient
          color1="#93c5fd"
          color2="#3b82f6"
          color3="#ffffff"
          timeSpeed={0.35}
          colorBalance={0.15}
          warpStrength={0.7}
          warpFrequency={3.5}
          warpSpeed={1.1}
          warpAmplitude={36}
          blendAngle={30.0}
          blendSoftness={0.1}
          rotationAmount={400.0}
          noiseScale={1.5}
          grainAmount={0.04}
          contrast={1.2}
          zoom={0.9}
        />
      </div>

      <div className="relative z-10 w-full max-w-md my-auto">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-brand-500/30 mx-auto mb-3 hover:scale-105 transition-transform">
            <span className="font-black text-2xl tracking-tighter text-white drop-shadow-sm">X</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            AttendX <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">Smart Portal</span>
          </h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
            AI-Ready Smart Attendance Engine for Universities
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1.5 mb-6 rounded-2xl glass-panel border border-slate-200 dark:border-slate-800 shadow-md">
          {[
            { id: 'student', label: 'Student', icon: GraduationCap },
            { id: 'teacher', label: 'Teacher', icon: UserCheck },
            { id: 'admin', label: 'Admin', icon: ShieldCheck }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleRoleTabChange(tab.id)}
              className={`flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all ${
                activeRole === tab.id
                  ? 'bg-gradient-to-r from-brand-600 to-indigo-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* BorderGlow Main Login Form Container */}
        <BorderGlow
          glowColor={currentConfig.glowColor}
          colors={currentConfig.colors}
          borderRadius={28}
          className="w-full"
        >
          <div className="neumorphic-card p-6 sm:p-8 space-y-5 border border-slate-200/80 dark:border-slate-800/80">
            <div>
              <div className="flex items-center space-x-2">
                <span className={`px-2.5 py-0.5 text-[10px] font-extrabold uppercase rounded-full border ${currentConfig.badgeColor}`}>
                  {activeRole} Login
                </span>
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-2">
                {currentConfig.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {currentConfig.subtitle}
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold border border-rose-500/20">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  {currentConfig.inputLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={currentConfig.placeholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center text-slate-600 dark:text-slate-400 cursor-pointer font-medium">
                  <input type="checkbox" defaultChecked className="rounded text-brand-600 mr-2" />
                  Keep me signed in
                </label>
                <a href="#" className="font-bold text-brand-600 dark:text-brand-400 hover:underline">
                  Forgot Password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-brand-600 via-blue-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2 active:scale-95"
              >
                <LogIn className="w-4 h-4" />
                <span>{loading ? 'Authenticating...' : `Sign In as ${activeRole.toUpperCase()}`}</span>
              </button>
            </form>
          </div>
        </BorderGlow>
      </div>
    </div>
  );
};
