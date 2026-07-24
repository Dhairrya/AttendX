import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';
import { CourseProvider } from './context/CourseContext';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LiveRoomModal } from './components/LiveRoomModal';
import { ScanQRModal } from './components/ScanQRModal';
import { PostAttendanceSummary } from './components/PostAttendanceSummary';
import Grainient from './components/Grainient';

import { Login } from './pages/Login';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ClassesPage } from './pages/ClassesPage';
import { StudentsPage } from './pages/StudentsPage';
import { TeachersPage } from './pages/TeachersPage';
import { SettingsPage } from './pages/SettingsPage';
import { JoinRoomPage } from './pages/JoinRoomPage';

const ProtectedLayout = () => {
  const { user, loading } = useAuth();
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isLiveRoomOpen, setIsLiveRoomOpen] = useState(false);
  const [activeLiveClass, setActiveLiveClass] = useState(null);
  const [postSummaryData, setPostSummaryData] = useState(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-slatebg dark:bg-darkbg flex flex-col items-center justify-center text-slate-500">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-xs font-bold">Initializing AttendX Engine...</p>
      </div>
    );
  }

  const handleStartLiveRoom = (classObj) => {
    setActiveLiveClass(classObj || { id: 'cls_1', subjectCode: 'CS-302', name: 'Computer Networks', room: 'Hall 302' });
    setIsLiveRoomOpen(true);
  };

  const handleEndRoomWithSummary = (summary) => {
    setPostSummaryData(summary);
  };

  const renderDashboardByRole = () => {
    if (user?.role === 'teacher') return <TeacherDashboard onStartLiveRoom={handleStartLiveRoom} />;
    if (user?.role === 'admin') return <AdminDashboard />;
    return <StudentDashboard onOpenScanner={() => setIsScannerOpen(true)} />;
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-slatebg dark:bg-darkbg text-slate-900 dark:text-slate-100 transition-colors bg-dot-grid overflow-x-hidden">
      {/* React Bits Grainient WebGL Background */}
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

      <div className="relative z-10 flex-1 flex flex-col">
        <Navbar
          onOpenScanner={() => setIsScannerOpen(true)}
          onStartLiveRoom={() => handleStartLiveRoom()}
        />

        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <main className="w-full">
          <Routes>
            <Route path="/dashboard" element={renderDashboardByRole()} />
            <Route path="/live-room" element={<TeacherDashboard onStartLiveRoom={handleStartLiveRoom} />} />
            <Route path="/attendance" element={renderDashboardByRole()} />
            <Route path="/classes" element={<ClassesPage onStartLiveRoom={handleStartLiveRoom} />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/notifications" element={renderDashboardByRole()} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>

      {/* Hero Feature Modals */}
      <ScanQRModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
      />

      <LiveRoomModal
        isOpen={isLiveRoomOpen}
        onClose={() => setIsLiveRoomOpen(false)}
        classInfo={activeLiveClass}
        onEndRoomWithSummary={handleEndRoomWithSummary}
      />

      <PostAttendanceSummary
        isOpen={!!postSummaryData}
        onClose={() => setPostSummaryData(null)}
        summaryData={postSummaryData}
      />
      </div>
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <CourseProvider>
            <Router>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/join/:roomId" element={<JoinRoomPage />} />
                <Route path="/*" element={<ProtectedLayout />} />
              </Routes>
            </Router>
          </CourseProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
