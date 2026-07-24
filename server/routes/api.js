const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const roomController = require('../controllers/roomController');
const dataController = require('../controllers/dataController');
const { auth, optionalAuth, checkRole } = require('../middleware/auth');

// Auth Routes
router.post('/auth/login', authController.login);
router.post('/auth/signup', authController.signup);
router.get('/auth/me', auth, authController.getCurrentUser);

// Dashboard & General Data
router.get('/dashboard', auth, dataController.getDashboard);
router.get('/classes', auth, dataController.getClasses);
router.get('/students', auth, dataController.getStudents);
router.get('/teachers', auth, dataController.getTeachers);
router.post('/users', optionalAuth, dataController.addUser);
router.delete('/users/:userId', optionalAuth, dataController.deleteUser);
router.get('/departments', auth, dataController.getDepartments);
router.get('/subjects', optionalAuth, dataController.getSubjects);
router.post('/subjects', optionalAuth, dataController.addSubject);
router.delete('/classes/:classId', optionalAuth, dataController.deleteClass);
router.get('/analytics', auth, dataController.getAnalytics);
router.get('/reports', auth, dataController.getReports);

// Live Attendance Room Routes (Teacher/Admin)
router.post('/room/start', auth, checkRole(['teacher', 'admin']), roomController.startRoom);
router.get('/room/:roomId', optionalAuth, roomController.getRoomDetails);
router.post('/room/:roomId/refresh-qr', auth, checkRole(['teacher', 'admin']), roomController.refreshQR);
router.post('/room/:roomId/extend', auth, checkRole(['teacher', 'admin']), roomController.extendTimer);
router.post('/room/:roomId/toggle-pause', auth, checkRole(['teacher', 'admin']), roomController.togglePause);
router.post('/room/:roomId/end', auth, checkRole(['teacher', 'admin']), roomController.endRoom);

// Student Attendance Scan & Join Route
router.post('/room/mark', optionalAuth, roomController.markAttendance);

module.exports = router;
