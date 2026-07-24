const dbStore = require('../services/dbStore');

exports.getDashboard = (req, res) => {
  const user = req.user;
  const userDetails = dbStore.findUserById(user.id);

  if (user.role === 'student') {
    return res.json({
      success: true,
      role: 'student',
      profile: userDetails,
      overallAttendance: userDetails ? userDetails.overallAttendance : 88.5,
      todayClasses: dbStore.classes,
      recentAttendance: dbStore.recentAttendance,
      notifications: dbStore.notifications
    });
  } else if (user.role === 'teacher') {
    const activeRoom = dbStore.getActiveRoomByTeacher(user.id);
    return res.json({
      success: true,
      role: 'teacher',
      profile: userDetails,
      todayClasses: dbStore.classes,
      activeRoom,
      recentAttendance: dbStore.recentAttendance,
      studentsCount: dbStore.getStudents().length,
      notifications: dbStore.notifications
    });
  } else {
    // Admin
    const analytics = dbStore.getAnalyticsSummary();
    return res.json({
      success: true,
      role: 'admin',
      profile: userDetails,
      analytics,
      departments: dbStore.departments,
      students: dbStore.getStudents(),
      teachers: dbStore.getTeachers(),
      notifications: dbStore.notifications
    });
  }
};

exports.getClasses = (req, res) => {
  res.json({ success: true, classes: dbStore.classes });
};

exports.getStudents = (req, res) => {
  res.json({ success: true, students: dbStore.getStudents() });
};

exports.getTeachers = (req, res) => {
  res.json({ success: true, teachers: dbStore.getTeachers() });
};

exports.deleteUser = (req, res) => {
  const { userId } = req.params;
  const result = dbStore.deleteUser(userId);
  res.json({
    success: true,
    message: 'User removed successfully',
    students: result.students,
    teachers: result.teachers
  });
};

exports.addUser = (req, res) => {
  const { name, email, role, department, rollNumber, designation } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email are required' });
  }

  const newUser = dbStore.addUser({
    name,
    email,
    role: role || 'student',
    department: department || 'Computer Science',
    rollNumber: rollNumber || `CS-2024-${Math.floor(100 + Math.random() * 900)}`,
    designation: designation || 'Assistant Professor'
  });

  res.json({
    success: true,
    message: `${role === 'teacher' ? 'Teacher' : 'Student'} added successfully`,
    user: newUser,
    students: dbStore.getStudents(),
    teachers: dbStore.getTeachers()
  });
};

exports.getDepartments = (req, res) => {
  res.json({ success: true, departments: dbStore.departments });
};

exports.getSubjects = (req, res) => {
  res.json({ success: true, subjects: dbStore.subjects });
};

exports.addSubject = (req, res) => {
  const { name, code, department, semester, credits, room, timeSlot } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Subject name is required' });
  }

  const result = dbStore.addSubject({
    name,
    code,
    department,
    semester,
    credits,
    room,
    timeSlot,
    instructor: req.user?.name || 'Dr. Alex Rivera'
  });

  res.json({
    success: true,
    message: `Subject ${name} added successfully!`,
    subject: result.subject,
    newClass: result.newClass,
    allSubjects: dbStore.subjects,
    allClasses: dbStore.classes
  });
};

exports.deleteClass = (req, res) => {
  const { classId } = req.params;
  const result = dbStore.deleteClass(classId);
  res.json({
    success: true,
    message: 'Class deleted successfully',
    allClasses: result.allClasses,
    allSubjects: result.allSubjects
  });
};

exports.getAnalytics = (req, res) => {
  const analytics = dbStore.getAnalyticsSummary();
  res.json({ success: true, analytics });
};

exports.getReports = (req, res) => {
  const students = dbStore.getStudents();
  const atRisk = students.filter(s => s.overallAttendance < 75);

  res.json({
    success: true,
    reports: {
      generatedAt: new Date().toISOString(),
      totalStudents: students.length,
      overallAttendanceAvg: 86.4,
      atRiskStudents: atRisk,
      recentSessions: dbStore.recentAttendance,
      departmentWise: dbStore.departments
    }
  });
};
