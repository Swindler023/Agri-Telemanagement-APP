<img width="877" height="185" alt="image" src="https://github.com/user-attachments/assets/016e122d-8522-499d-b5fa-cedfc91f83e8" />




# Telegestion SP - Agricultural TeleManagement System

An intelligent agricultural remote management system for monitoring and controlling pumping stations and irrigation networks.

## Features

- **Real-time Monitoring**: Live sensor data from soil moisture, temperature, water levels, and pressure sensors
- **Automated Irrigation**: Smart scheduling and moisture-based triggers
- **Pumping Station Control**: Remote management of multiple pump stations
- **IoT Simulation**: Realistic sensor data simulation with WebSocket communication
- **Dashboard Interface**: Modern, responsive web interface
- **Alert System**: Real-time notifications for system anomalies

## Installation

### Prerequisites
- Node.js (version 14+)
- npm package manager

### Setup

1. **Install dependencies**
```bash
# Backend dependencies
npm install

# Frontend dependencies
cd client && npm install && cd ..
```

2. **Environment Configuration**
```bash
# Copy environment template
cp env.example .env

# Edit .env with your configuration
```

3. **Start the application**
```bash
# Development mode (both backend and frontend)
npm run dev

# Or individually:
npm run server  # Backend (port 5000)
npm run client  # Frontend (port 3000)
```

4. **Access the system**
- Dashboard: http://localhost:3000
- API: http://localhost:5000

## Getting Started

1. **Create Admin User**: Click "Create Default Admin" on login page
2. **Login**: Use credentials `admin` / `admin123`
3. **Explore**: Navigate through Dashboard, Stations, Sensors, and Irrigation pages

## System Components

### Dashboard
- System statistics and overview
- Real-time sensor data
- System alerts and notifications

### Stations Management
- View all pumping stations
- Control station status (online/offline/maintenance)
- Monitor connected zones and sensors

### Sensor Monitoring
- Real-time sensor readings
- Sensor status tracking
- Data visualization

### Irrigation Control
- Manual irrigation triggers
- Irrigation zone management
- Automated scheduling

## Technology Stack

- **Backend**: Node.js, Express.js, Socket.IO, SQLite
- **Frontend**: React.js, Responsive CSS
- **Real-time**: WebSocket communication
- **Database**: SQLite with agricultural data schema
- **Authentication**: JWT-based security

## Interface

The system features a responsive design that works on:
- Desktop computers
- Tablets
- Mobile devices

## Development

### Project Structure
```
main/
├── server/           # Backend application
├── client/           # React frontend
├── package.json      # Dependencies and scripts
└── README.md         # Documentation
```

### Key Scripts
- `npm run dev`: Development mode
- `npm run server`: Backend only
- `npm run client`: Frontend only
- `npm run build`: Production build

## Benefits

- Remote agricultural monitoring
- Water usage optimization
- Automated irrigation control
- Real-time system alerts
- Data-driven decision making
- Reduced operational costs

---

Built for modern precision agriculture and efficient resource management. 
