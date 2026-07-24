const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const dbStore = require('./services/dbStore');
const apiRoutes = require('./routes/api');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Attach io instance to req for controllers
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', platform: 'AttendX API Server', time: new Date().toISOString() });
});

// Socket.IO Real-time Connection Setup
io.on('connection', (socket) => {
  console.log(`⚡ Socket connected: ${socket.id}`);

  // Join specific Live Attendance Room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room: ${roomId}`);
    
    // Send initial room state
    const room = dbStore.getRoom(roomId);
    if (room) {
      socket.emit('room_state', room);
    }
  });

  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`Socket ${socket.id} left room: ${roomId}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Socket disconnected: ${socket.id}`);
  });
});

// Automatic 20-Second Dynamic QR Code Refresh Loop for Active Rooms
setInterval(() => {
  for (const [roomId, room] of dbStore.activeRooms.entries()) {
    if (room.status === 'active') {
      const now = Date.now();
      // Check timer expiration
      if (now > room.expiresAt) {
        dbStore.endRoom(roomId);
        io.to(roomId).emit('room_ended', { roomId, summary: room });
      } else if (now >= room.qrExpiresAt) {
        // Refresh dynamic QR salt every 20 seconds
        const updatedRoom = dbStore.refreshRoomQR(roomId);
        if (updatedRoom) {
          io.to(roomId).emit('qr_updated', {
            dynamicSalt: updatedRoom.dynamicSalt,
            qrExpiresAt: updatedRoom.qrExpiresAt
          });
        }
      }
    }
  }
}, 3000); // Check every 3 seconds

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
  ======================================================
  🚀 ATTENDX BACKEND SERVER RUNNING
  ------------------------------------------------------
  ✦ Host: 0.0.0.0 (Network Accessible)
  ✦ Port: ${PORT}
  ✦ Mode: Production Ready / Hybrid DB Engine Active
  ✦ Realtime Socket.IO: Connected
  ✦ Live QR Dynamic Refresh Loop: 20-second Interval Active
  ======================================================
  `);
});
