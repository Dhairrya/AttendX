import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import {
  X,
  Play,
  Pause,
  Plus,
  RefreshCw,
  CheckCircle2,
  Users,
  Clock,
  QrCode,
  ShieldCheck,
  Zap,
  Sparkles,
  Award
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const LiveRoomModal = ({ isOpen, onClose, classInfo, onEndRoomWithSummary }) => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [roomData, setRoomData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState(600); // 10 mins
  const [qrCycleProgress, setQrCycleProgress] = useState(100);
  const [qrSalt, setQrSalt] = useState('salt_initial_8829');

  // Initialize or fetch room
  useEffect(() => {
    if (!isOpen) return;

    setLoading(true);
    fetch('/api/room/start', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('attendx_token')}`
      },
      body: JSON.stringify({
        classId: classInfo?.id || 'cls_1',
        durationMinutes: 10
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setRoomData(data.room);
          setQrSalt(data.room.dynamicSalt);
          if (data.room.expiresAt) {
            const rem = Math.max(0, Math.floor((data.room.expiresAt - Date.now()) / 1000));
            setTimeLeftSeconds(rem);
          }
        }
      })
      .catch(err => console.error('Failed to start room:', err))
      .finally(() => setLoading(false));
  }, [isOpen, classInfo]);

  // Socket setup for room events
  useEffect(() => {
    if (!socket || !roomData?.roomId) return;

    socket.emit('join_room', roomData.roomId);

    socket.on('student_joined', (data) => {
      setRoomData(prev => {
        if (!prev) return prev;
        const updatedStudents = [data.record, ...prev.presentStudents.filter(s => s.studentId !== data.record.studentId)];
        return {
          ...prev,
          presentStudents: updatedStudents,
          presentCount: updatedStudents.length,
          absentCount: Math.max(0, prev.enrolledTotal - updatedStudents.length),
          fastestScanTime: prev.fastestScanTime ? (parseFloat(data.record.scanSpeed) < parseFloat(prev.fastestScanTime) ? data.record.scanSpeed : prev.fastestScanTime) : data.record.scanSpeed
        };
      });

      // Fire subtle confetti burst on new scan
      confetti({ particleCount: 20, spread: 60, origin: { y: 0.7 } });
    });

    socket.on('qr_updated', (data) => {
      setQrSalt(data.dynamicSalt);
      setQrCycleProgress(100);
    });

    socket.on('timer_extended', (data) => {
      const rem = Math.max(0, Math.floor((data.expiresAt - Date.now()) / 1000));
      setTimeLeftSeconds(rem);
    });

    socket.on('room_status_changed', (data) => {
      setRoomData(prev => prev ? { ...prev, status: data.status } : prev);
    });

    return () => {
      socket.emit('leave_room', roomData.roomId);
      socket.off('student_joined');
      socket.off('qr_updated');
      socket.off('timer_extended');
      socket.off('room_status_changed');
    };
  }, [socket, roomData?.roomId]);

  // Master Timer tick & 20s QR rotation bar
  useEffect(() => {
    if (!isOpen || roomData?.status !== 'active') return;

    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });

      setQrCycleProgress(prev => {
        if (prev <= 5) return 100;
        return prev - 5;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, roomData?.status]);

  if (!isOpen) return null;

  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Network IP / Domain resolution for default phone camera apps
  const hostHost = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && roomData?.networkIp
    ? roomData.networkIp
    : window.location.hostname;
  const portStr = window.location.port ? `:${window.location.port}` : '';
  const dynamicQrPayload = `http://${hostHost}${portStr}/join/${roomData?.roomId || 'ROOM-CS-302-10AM'}?salt=${qrSalt}`;

  const handleForceRefreshQR = async () => {
    if (!roomData?.roomId) return;
    try {
      const res = await fetch(`/api/room/${roomData.roomId}/refresh-qr`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        setQrSalt(data.room.dynamicSalt);
        setQrCycleProgress(100);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExtendTimer = async () => {
    if (!roomData?.roomId) return;
    try {
      const res = await fetch(`/api/room/${roomData.roomId}/extend`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('attendx_token')}`
        },
        body: JSON.stringify({ minutes: 5 })
      });
      const data = await res.json();
      if (data.success) {
        setTimeLeftSeconds(prev => prev + 300);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePause = async () => {
    if (!roomData?.roomId) return;
    try {
      const res = await fetch(`/api/room/${roomData.roomId}/toggle-pause`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        setRoomData(prev => ({ ...prev, status: data.room.status }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEndSession = async () => {
    if (!roomData?.roomId) return;
    try {
      const res = await fetch(`/api/room/${roomData.roomId}/end`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('attendx_token')}` }
      });
      const data = await res.json();
      if (data.success) {
        onClose();
        if (onEndRoomWithSummary) {
          onEndRoomWithSummary(data.room || roomData);
        }
      }
    } catch (err) {
      onClose();
    }
  };

  // Simulate a student joining (for instant dynamic teacher preview)
  const handleSimulateStudentScan = () => {
    if (!roomData?.roomId) return;
    const sampleNames = ['Marcus Chen', 'Sophia Patel', 'Emma Watson', 'David Kim', 'Lucas Vance'];
    const randomName = sampleNames[Math.floor(Math.random() * sampleNames.length)];
    const mockStudentId = `usr_std_${Math.floor(Math.random() * 100)}`;

    fetch('/api/room/mark', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('attendx_token')}`
      },
      body: JSON.stringify({
        roomId: roomData.roomId,
        deviceSignature: 'Simulated Device Pixel 8 Pro'
      })
    });
  };

  const presentPct = roomData?.enrolledTotal ? Math.round((roomData.presentCount / roomData.enrolledTotal) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl glass-panel rounded-3xl shadow-2xl overflow-hidden border border-white/20 dark:border-slate-700/50 max-h-[92vh] flex flex-col">
        {/* Header Bar */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-base tracking-tight text-white">
                  Live Attendance Room: {roomData?.roomId || 'CN-302-10AM'}
                </h3>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-500/30 uppercase tracking-wider">
                  {roomData?.status || 'Active'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {roomData?.subjectName || 'Computer Networks'} • {roomData?.roomNumber || 'Hall 302'} • Instructor: {roomData?.teacherName}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleSimulateStudentScan}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-brand-500/20 text-brand-300 hover:bg-brand-500/30 text-xs font-semibold border border-brand-500/30 transition-all"
              title="Test Student Check-in"
            >
              <Zap className="w-3.5 h-3.5 text-brand-400" />
              <span>Simulate Check-in</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Room Main Content */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Live QR Code & Rotation Timer */}
          <div className="lg:col-span-5 flex flex-col items-center justify-between neumorphic-card p-6 border border-slate-200 dark:border-slate-800">
            <div className="text-center w-full">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Encrypted Dynamic QR
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Auto-refreshes every 20s to prevent proxy scans
              </p>
            </div>

            {/* Large QR Display */}
            <div className="relative my-4 p-4 rounded-2xl bg-white shadow-xl border-4 border-brand-500/20 group">
              <QRCodeSVG
                value={dynamicQrPayload}
                size={220}
                level="H"
                includeMargin={true}
              />
              <div className="absolute inset-0 flex items-center justify-center bg-white/90 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                <button
                  onClick={handleForceRefreshQR}
                  className="flex items-center space-x-2 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold shadow-lg"
                >
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Refresh Token</span>
                </button>
              </div>
            </div>

            <div className="text-center mb-3">
              <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                📱 Direct Phone Scan Link:
              </p>
              <a
                href={dynamicQrPayload}
                target="_blank"
                rel="noreferrer"
                className="text-[11px] font-mono font-bold text-brand-600 dark:text-brand-400 hover:underline break-all"
              >
                {dynamicQrPayload}
              </a>
            </div>

            {/* 20s QR Progress Bar */}
            <div className="w-full space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span className="flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-500" />
                  <span>Dynamic Token Status</span>
                </span>
                <span>Refreshes in {Math.ceil((qrCycleProgress / 100) * 20)}s</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 transition-all duration-1000"
                  style={{ width: `${qrCycleProgress}%` }}
                ></div>
              </div>
            </div>

            {/* Action Bar: Pause, Extend, End */}
            <div className="w-full grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleTogglePause}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all"
              >
                {roomData?.status === 'active' ? <Pause className="w-3.5 h-3.5 text-amber-500" /> : <Play className="w-3.5 h-3.5 text-emerald-500" />}
                <span>{roomData?.status === 'active' ? 'Pause' : 'Resume'}</span>
              </button>

              <button
                onClick={handleExtendTimer}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 hover:bg-brand-100 text-xs font-bold transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+5 Mins</span>
              </button>

              <button
                onClick={handleEndSession}
                className="flex items-center justify-center space-x-1.5 py-2.5 px-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition-all"
              >
                <X className="w-3.5 h-3.5" />
                <span>End Room</span>
              </button>
            </div>
          </div>

          {/* Right Column: Realtime Feed & Live Statistics */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            {/* Live Metrics Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20">
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                  <Users className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold uppercase">Present</span>
                </div>
                <p className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">
                  {roomData?.presentCount || 0}
                </p>
                <span className="text-[10px] font-semibold text-slate-500">Out of {roomData?.enrolledTotal || 60}</span>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-blue-500/5 border border-indigo-500/20">
                <div className="flex items-center justify-between text-brand-600 dark:text-brand-400">
                  <Award className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold uppercase">Attendance %</span>
                </div>
                <p className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">
                  {presentPct}%
                </p>
                <span className="text-[10px] font-semibold text-slate-500">Realtime percentage</span>
              </div>

              <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20">
                <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
                  <Clock className="w-4 h-4" />
                  <span className="text-[10px] font-extrabold uppercase">Timer</span>
                </div>
                <p className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1 font-mono">
                  {formatTimer(timeLeftSeconds)}
                </p>
                <span className="text-[10px] font-semibold text-slate-500">Session countdown</span>
              </div>
            </div>

            {/* Realtime Joined Student Stream */}
            <div className="flex-1 neumorphic-card p-4 flex flex-col border border-slate-200 dark:border-slate-800 min-h-[280px]">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                  <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                    Live Student Stream
                  </h4>
                </div>
                <span className="text-xs font-semibold text-slate-400">
                  {roomData?.presentStudents?.length || 0} Scanned
                </span>
              </div>

              <div className="flex-1 overflow-y-auto mt-3 space-y-2.5 max-h-[300px] pr-1">
                {roomData?.presentStudents?.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center py-10 text-center text-slate-400">
                    <QrCode className="w-10 h-10 mb-2 opacity-40 animate-pulse" />
                    <p className="text-xs font-semibold">Waiting for students to scan QR...</p>
                    <p className="text-[11px] text-slate-500 mt-1">Students scanning QR code will slide in here live.</p>
                  </div>
                ) : (
                  roomData?.presentStudents.map((s, idx) => (
                    <div
                      key={s.studentId + idx}
                      className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 animate-in slide-in-from-top-3 duration-300"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={s.avatar}
                          alt={s.name}
                          className="w-9 h-9 rounded-xl object-cover ring-2 ring-emerald-500/40"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{s.name}</p>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
                              Present
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {s.rollNumber} • Scan Speed: <span className="font-semibold text-brand-600 dark:text-brand-400">{s.scanSpeed}</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">
                          {s.timestamp}
                        </span>
                        <p className="text-[10px] text-slate-400">Verified</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
