// State manager for AttendX supporting both MongoDB and instant in-memory store
const { initialUsers, initialDepartments, initialSubjects, initialClasses, initialRecentAttendance, initialNotifications } = require('../data/initialData');
const crypto = require('crypto');
const os = require('os');

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

class DBStore {
  constructor() {
    this.users = [...initialUsers];
    this.departments = [...initialDepartments];
    this.subjects = [...initialSubjects];
    this.classes = [...initialClasses];
    this.recentAttendance = [...initialRecentAttendance];
    this.notifications = [...initialNotifications];
    
    // Live Active Attendance Rooms
    // roomId -> { roomId, classId, subjectCode, subjectName, teacherId, teacherName, roomNumber, durationMinutes, startTime, expiresAt, status: 'active'|'paused'|'ended', presentStudents: [], dynamicSalt: string, qrExpiresAt: number }
    this.activeRooms = new Map();
  }

  // User Operations
  findUserByEmail(email) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  findUserById(id) {
    return this.users.find(u => u.id === id);
  }

  addUser(userData) {
    const newUser = {
      id: `usr_${Date.now()}`,
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      overallAttendance: 100,
      ...userData
    };
    this.users.push(newUser);
    return newUser;
  }

  deleteUser(userId) {
    this.users = this.users.filter(u => u.id !== userId && u.email !== userId);
    return {
      success: true,
      students: this.getStudents(),
      teachers: this.getTeachers()
    };
  }

  getStudents() {
    return this.users.filter(u => u.role === 'student');
  }

  getTeachers() {
    return this.users.filter(u => u.role === 'teacher');
  }

  // Live Attendance Room Operations
  createLiveRoom({ classId, teacherId, durationMinutes = 10 }) {
    const cls = this.classes.find(c => c.id === classId) || {
      subjectCode: 'CS-302',
      subjectName: 'Computer Networks',
      roomNumber: 'Hall 302',
      teacherName: 'Dr. Sarah Jenkins'
    };

    const roomId = `ROOM-${cls.subjectCode}-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = Date.now();
    const expiresAt = now + durationMinutes * 60 * 1000;
    const dynamicSalt = crypto.randomBytes(6).toString('hex');
    const qrExpiresAt = now + 20000; // 20-second dynamic refresh cycle

    const roomData = {
      roomId,
      classId,
      subjectCode: cls.subjectCode,
      subjectName: cls.subjectName,
      roomNumber: cls.roomNumber,
      teacherId,
      teacherName: cls.teacherName || 'Dr. Sarah Jenkins',
      durationMinutes,
      startTime: now,
      expiresAt,
      status: 'active',
      dynamicSalt,
      qrExpiresAt,
      networkIp: getLocalIP(),
      presentCount: 0,
      absentCount: (cls.enrolledCount || 60),
      enrolledTotal: (cls.enrolledCount || 60),
      presentStudents: [],
      fastestScanTime: null,
    };

    this.activeRooms.set(roomId, roomData);
    return roomData;
  }

  getRoom(roomId) {
    return this.activeRooms.get(roomId);
  }

  getActiveRoomByTeacher(teacherId) {
    for (const room of this.activeRooms.values()) {
      if (room.teacherId === teacherId && room.status !== 'ended') {
        return room;
      }
    }
    return null;
  }

  refreshRoomQR(roomId) {
    const room = this.activeRooms.get(roomId);
    if (!room || room.status !== 'active') return null;

    const now = Date.now();
    room.dynamicSalt = crypto.randomBytes(6).toString('hex');
    room.qrExpiresAt = now + 20000; // 20s
    this.activeRooms.set(roomId, room);
    return room;
  }

  extendRoomTimer(roomId, extraMinutes = 5) {
    const room = this.activeRooms.get(roomId);
    if (!room) return null;

    room.expiresAt += extraMinutes * 60 * 1000;
    room.durationMinutes += extraMinutes;
    this.activeRooms.set(roomId, room);
    return room;
  }

  pauseOrResumeRoom(roomId) {
    const room = this.activeRooms.get(roomId);
    if (!room) return null;

    room.status = room.status === 'active' ? 'paused' : 'active';
    this.activeRooms.set(roomId, room);
    return room;
  }

  endRoom(roomId) {
    const room = this.activeRooms.get(roomId);
    if (!room) return null;

    room.status = 'ended';
    room.endedAt = Date.now();
    this.activeRooms.set(roomId, room);
    return room;
  }

  // Student Check-in handler
  markStudentAttendance({ roomId, studentId, name, rollNumber, deviceSignature }) {
    const room = this.activeRooms.get(roomId);
    if (!room) {
      return { success: false, message: 'Invalid or expired Attendance Room.' };
    }

    if (room.status !== 'active') {
      return { success: false, message: `Room is currently ${room.status}.` };
    }

    if (Date.now() > room.expiresAt) {
      room.status = 'ended';
      return { success: false, message: 'Attendance session timer has expired.' };
    }

    // Determine target name and roll number
    const targetUser = studentId ? this.findUserById(studentId) : null;
    const finalName = (name && name.trim()) || (targetUser ? targetUser.name : 'Student');
    const finalRoll = (rollNumber && rollNumber.trim()) || (targetUser ? targetUser.rollNumber : 'CS-2024-042');

    // Strict duplicate check by studentId OR enrollment/roll number
    const existing = room.presentStudents.find(
      s => (studentId && s.studentId === studentId) ||
           (s.rollNumber && s.rollNumber.toLowerCase().trim() === finalRoll.toLowerCase().trim())
    );

    if (existing) {
      return {
        success: false,
        alreadyMarked: true,
        message: `Attendance already confirmed for Enrollment No. ${finalRoll} in this class.`,
        record: existing
      };
    }

    const timeDiff = Math.floor((Date.now() - room.startTime) / 1000);
    const formattedScanSpeed = `${timeDiff < 1 ? 1.2 : (timeDiff + (Math.random() * 2)).toFixed(1)}s`;

    const record = {
      studentId: studentId || `usr_${Date.now()}`,
      name: finalName,
      rollNumber: finalRoll,
      avatar: (targetUser && targetUser.avatar) || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      department: (targetUser && targetUser.department) || 'Computer Science',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      date: new Date().toISOString().split('T')[0],
      scanSpeed: formattedScanSpeed,
      deviceSignature: deviceSignature || 'Mobile Browser',
      status: 'Present'
    };

    room.presentStudents.unshift(record); // newest first
    room.presentCount = room.presentStudents.length;
    room.absentCount = Math.max(0, room.enrolledTotal - room.presentCount);

    if (!room.fastestScanTime || parseFloat(formattedScanSpeed) < parseFloat(room.fastestScanTime)) {
      room.fastestScanTime = formattedScanSpeed;
    }

    // Record in global student history
    this.recentAttendance.unshift({
      id: `att_${Date.now()}`,
      date: record.date,
      time: record.timestamp,
      subject: room.subjectName,
      status: 'Present',
      scanSpeed: formattedScanSpeed,
      room: room.roomNumber
    });

    // Send Notification to Student
    this.notifications.unshift({
      id: `not_${Date.now()}`,
      type: 'success',
      title: 'Attendance Confirmed',
      message: `Marked Present in ${room.subjectName} (${room.roomNumber})`,
      timestamp: 'Just now',
      read: false
    });

    return {
      success: true,
      message: 'Attendance marked successfully!',
      record,
      roomSummary: {
        presentCount: room.presentCount,
        absentCount: room.absentCount,
        attendancePercentage: Math.round((room.presentCount / room.enrolledTotal) * 100)
      }
    };
  }

  addSubject(subjectData) {
    const newSubject = {
      id: `sbj_${Date.now()}`,
      code: subjectData.code || `CS-${Math.floor(100 + Math.random() * 900)}`,
      name: subjectData.name,
      department: subjectData.department || 'Computer Science',
      semester: subjectData.semester || '6th Semester',
      credits: subjectData.credits || 4,
      instructor: subjectData.instructor || 'Dr. Alex Rivera',
      room: subjectData.room || 'Hall 302',
      timeSlot: subjectData.timeSlot || '10:00 AM - 11:30 AM',
      enrolledTotal: subjectData.enrolledTotal || 52
    };
    this.subjects.push(newSubject);

    const newClass = {
      id: `cls_${Date.now()}`,
      subjectCode: newSubject.code,
      name: newSubject.name,
      room: newSubject.room,
      time: newSubject.timeSlot,
      status: 'Scheduled',
      enrolledTotal: newSubject.enrolledTotal,
      instructor: newSubject.instructor
    };
    this.classes.push(newClass);

    return { subject: newSubject, newClass };
  }

  deleteClass(classId) {
    this.classes = this.classes.filter(c => c.id !== classId && c.subjectCode !== classId);
    this.subjects = this.subjects.filter(s => s.id !== classId && s.code !== classId);
    return { success: true, allClasses: this.classes, allSubjects: this.subjects };
  }

  // Reports & Analytics
  getAnalyticsSummary() {
    const students = this.getStudents();
    const atRisk = students.filter(s => s.overallAttendance < 75);
    const overallAvg = Math.round(students.reduce((acc, curr) => acc + curr.overallAttendance, 0) / (students.length || 1));

    return {
      totalStudents: students.length,
      totalTeachers: this.getTeachers().length,
      totalDepartments: this.departments.length,
      overallAverageAttendance: overallAvg,
      atRiskCount: atRisk.length,
      atRiskStudents: atRisk,
      departmentComparison: this.departments,
      dailyTrend: [
        { day: 'Mon', attendancePct: 89 },
        { day: 'Tue', attendancePct: 92 },
        { day: 'Wed', attendancePct: 86 },
        { day: 'Thu', attendancePct: 94 },
        { day: 'Fri', attendancePct: 88 },
        { day: 'Sat', attendancePct: 81 },
      ]
    };
  }
}

const dbStore = new DBStore();
module.exports = dbStore;
