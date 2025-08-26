const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/build')));

const database = require('./database/db');

app.use('/api/stations', require('./routes/stations'));
app.use('/api/sensors', require('./routes/sensors'));
app.use('/api/irrigation', require('./routes/irrigation'));
app.use('/api/auth', require('./routes/auth'));

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('join_station', (stationId) => {
    socket.join(`station_${stationId}`);
    console.log(`Client ${socket.id} joined station ${stationId}`);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await database.initializeDatabase();
    
    const sensorManager = require('./services/realSensorManager');
    await sensorManager.startSensorManager(io);

    const automationEngine = require('./services/automationEngine');
    automationEngine.startAutomation(io);

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Dashboard: http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer(); 