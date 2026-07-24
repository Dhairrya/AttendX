const dbStore = require('../services/dbStore');

// Create a new Live Attendance Room
exports.startRoom = (req, res) => {
  const { classId, durationMinutes } = req.body;
  const teacherId = req.user.id;

  // Check if teacher already has active room
  const activeRoom = dbStore.getActiveRoomByTeacher(teacherId);
  if (activeRoom) {
    return res.json({
      success: true,
      message: 'Active room retrieved',
      room: activeRoom
    });
  }

  const newRoom = dbStore.createLiveRoom({
    classId: classId || 'cls_1',
    teacherId,
    durationMinutes: durationMinutes || 10
  });

  // Notify socket server if IO instance is attached
  if (req.io) {
    req.io.emit('room_created', newRoom);
  }

  res.status(201).json({
    success: true,
    message: 'Live Attendance Room created successfully!',
    room: newRoom
  });
};

// Get details of a live room
exports.getRoomDetails = (req, res) => {
  const { roomId } = req.params;
  const room = dbStore.getRoom(roomId);

  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found.' });
  }

  res.json({ success: true, room });
};

// Force dynamic QR refresh
exports.refreshQR = (req, res) => {
  const { roomId } = req.params;
  const room = dbStore.refreshRoomQR(roomId);

  if (!room) {
    return res.status(400).json({ success: false, message: 'Failed to refresh QR or room is inactive.' });
  }

  if (req.io) {
    req.io.to(roomId).emit('qr_updated', {
      dynamicSalt: room.dynamicSalt,
      qrExpiresAt: room.qrExpiresAt
    });
  }

  res.json({ success: true, room });
};

// Extend Timer
exports.extendTimer = (req, res) => {
  const { roomId } = req.params;
  const { minutes } = req.body;

  const room = dbStore.extendRoomTimer(roomId, minutes || 5);
  if (!room) {
    return res.status(400).json({ success: false, message: 'Room not found or cannot extend.' });
  }

  if (req.io) {
    req.io.to(roomId).emit('timer_extended', { expiresAt: room.expiresAt });
  }

  res.json({ success: true, room });
};

// Toggle Pause/Active
exports.togglePause = (req, res) => {
  const { roomId } = req.params;
  const room = dbStore.pauseOrResumeRoom(roomId);

  if (!room) {
    return res.status(400).json({ success: false, message: 'Room not found.' });
  }

  if (req.io) {
    req.io.to(roomId).emit('room_status_changed', { status: room.status });
  }

  res.json({ success: true, room });
};

// End Room Session
exports.endRoom = (req, res) => {
  const { roomId } = req.params;
  const room = dbStore.endRoom(roomId);

  if (!room) {
    return res.status(400).json({ success: false, message: 'Room not found.' });
  }

  if (req.io) {
    req.io.to(roomId).emit('room_ended', { roomId, summary: room });
  }

  res.json({ success: true, room });
};

// Mark Attendance by Student (from app or direct phone camera scan)
exports.markAttendance = (req, res) => {
  const { roomId, name, rollNumber, deviceSignature } = req.body;
  const studentId = req.user ? req.user.id : null;

  if (!roomId) {
    return res.status(400).json({ success: false, message: 'Room ID is required.' });
  }

  const result = dbStore.markStudentAttendance({
    roomId,
    studentId,
    name,
    rollNumber,
    deviceSignature
  });

  if (!result.success) {
    return res.status(400).json(result);
  }

  // Socket notification to teacher & room observers
  if (req.io) {
    req.io.to(roomId).emit('student_joined', {
      record: result.record,
      roomSummary: result.roomSummary
    });
  }

  res.json(result);
};
