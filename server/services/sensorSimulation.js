const database = require('../database/db');

class SensorSimulation {
  constructor() {
    this.isRunning = false;
    this.intervals = [];
    this.io = null;
  }

  startSimulation(io) {
    this.io = io;
    this.isRunning = true;
    
    console.log('🌱 Starting IoT sensor simulation...');
    
    const interval = setInterval(() => {
      this.generateSensorData();
    }, 5000);
    
    this.intervals.push(interval);
    console.log('📡 IoT sensor simulation started');
  }

  generateSensorData() {
    if (!this.isRunning) return;
    
    const db = database.getDatabase();
    const query = "SELECT * FROM sensors WHERE status = 'active'";
    
    db.all(query, [], (err, sensors) => {
      if (err) {
        console.error('Error fetching sensors:', err);
        return;
      }
      
      sensors.forEach(sensor => {
        let value;
        
        switch (sensor.type) {
          case 'soil_moisture':
            value = 30 + Math.random() * 40;
            break;
          case 'temperature':
            value = 20 + Math.random() * 15;
            break;
          case 'water_level':
            value = 3 + Math.random() * 4;
            break;
          case 'pressure':
            value = 2 + Math.random() * 3;
            break;
          default:
            value = Math.random() * 100;
        }
        
        this.saveSensorReading(sensor.id, value);
        
        if (this.io) {
          this.io.emit('sensor_data', {
            sensor_id: sensor.id,
            sensor_name: sensor.name,
            type: sensor.type,
            value: value,
            unit: sensor.unit,
            timestamp: new Date().toISOString(),
            station_id: sensor.station_id
          });
        }
      });
    });
  }

  saveSensorReading(sensorId, value, quality = 'good') {
    const db = database.getDatabase();
    const query = "INSERT INTO sensor_readings (sensor_id, value, quality) VALUES (?, ?, ?)";
    
    db.run(query, [sensorId, value, quality], (err) => {
      if (err) {
        console.error('Error saving sensor reading:', err);
      }
    });
  }

  stopSimulation() {
    this.isRunning = false;
    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];
    console.log('🛑 Sensor simulation stopped');
  }
}

module.exports = new SensorSimulation(); 