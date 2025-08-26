const database = require('../database/db');
const SerialPort = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const mqtt = require('mqtt');

class RealSensorManager {
  constructor() {
    this.isRunning = false;
    this.io = null;
    this.serialPort = null;
    this.mqttClient = null;
    this.connectionType = process.env.SENSOR_CONNECTION_TYPE || 'simulation';
    
    this.config = {
      serial: {
        port: process.env.SERIAL_PORT || 'COM3',
        baudRate: parseInt(process.env.SERIAL_BAUD_RATE) || 9600
      },
      mqtt: {
        broker: process.env.MQTT_BROKER || 'mqtt://localhost:1883',
        topic: 'sensors/+/data'
      },
      http: {
        pollInterval: parseInt(process.env.HTTP_POLL_INTERVAL) || 30000
      }
    };
  }

  async startSensorManager(io) {
    this.io = io;
    this.isRunning = true;
    
    console.log(`🔌 Starting sensor manager with connection type: ${this.connectionType}`);
    
    switch (this.connectionType) {
      case 'serial':
        await this.initializeSerial();
        break;
      case 'mqtt':
        await this.initializeMQTT();
        break;
      case 'http':
        await this.initializeHTTP();
        break;
      default:
        console.log('⚠️  Using simulation mode - set SENSOR_CONNECTION_TYPE to connect real sensors');
        await this.startSimulation();
    }
  }

  async initializeSerial() {
    try {
      this.serialPort = new SerialPort({
        path: this.config.serial.port,
        baudRate: this.config.serial.baudRate
      });
      
      const parser = this.serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));
      
      parser.on('data', (data) => {
        try {
          const sensorData = JSON.parse(data);
          this.processSensorData(sensorData);
        } catch (err) {
          console.error('Error parsing serial sensor data:', err);
        }
      });
      
      this.serialPort.on('error', (err) => {
        console.error('Serial port error:', err);
      });
      
      console.log('📡 Serial sensor connection established');
    } catch (error) {
      console.error('Failed to initialize serial connection:', error);
      console.log('Falling back to simulation mode...');
      await this.startSimulation();
    }
  }

  async initializeMQTT() {
    try {
      this.mqttClient = mqtt.connect(this.config.mqtt.broker);
      
      this.mqttClient.on('connect', () => {
        console.log('📡 Connected to MQTT broker');
        this.mqttClient.subscribe(this.config.mqtt.topic);
      });
      
      this.mqttClient.on('message', (topic, message) => {
        try {
          const sensorId = topic.split('/')[1];
          const data = JSON.parse(message.toString());
          
          this.processSensorData({
            sensorId: parseInt(sensorId),
            type: data.type,
            value: data.value,
            quality: data.quality || 'good'
          });
        } catch (err) {
          console.error('Error parsing MQTT sensor data:', err);
        }
      });
      
      this.mqttClient.on('error', (err) => {
        console.error('MQTT connection error:', err);
      });
      
    } catch (error) {
      console.error('Failed to initialize MQTT connection:', error);
      console.log('Falling back to simulation mode...');
      await this.startSimulation();
    }
  }

  async initializeHTTP() {
    const axios = require('axios');
    
    const pollSensors = async () => {
      if (!this.isRunning) return;
      
      try {
        const db = database.getDatabase();
        const sensors = await new Promise((resolve, reject) => {
          db.all("SELECT * FROM sensors WHERE status = 'active'", [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
          });
        });
        
        for (const sensor of sensors) {
          if (sensor.api_endpoint) {
            try {
              const response = await axios.get(sensor.api_endpoint);
              this.processSensorData({
                sensorId: sensor.id,
                type: sensor.type,
                value: response.data.value,
                quality: response.data.quality || 'good'
              });
            } catch (err) {
              console.error(`Error fetching data from sensor ${sensor.id}:`, err);
            }
          }
        }
      } catch (error) {
        console.error('Error polling HTTP sensors:', error);
      }
      
      setTimeout(pollSensors, this.config.http.pollInterval);
    };
    
    console.log('📡 Starting HTTP sensor polling');
    pollSensors();
  }

  async startSimulation() {
    const sensorSimulation = require('./sensorSimulation');
    sensorSimulation.startSimulation(this.io);
  }

  processSensorData(data) {
    if (!this.validateSensorData(data)) {
      console.error('Invalid sensor data received:', data);
      return;
    }
    
    this.saveSensorReading(data.sensorId, data.value, data.quality);
    
    if (this.io) {
      this.io.emit('sensor_data', {
        sensor_id: data.sensorId,
        sensor_name: data.sensorName,
        type: data.type,
        value: data.value,
        unit: data.unit,
        timestamp: new Date().toISOString(),
        quality: data.quality || 'good'
      });
    }
    
    this.checkAlerts(data);
  }

  validateSensorData(data) {
    return data && 
           typeof data.sensorId === 'number' && 
           typeof data.value === 'number' && 
           !isNaN(data.value);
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

  checkAlerts(data) {
    const db = database.getDatabase();
    const query = "SELECT * FROM sensors WHERE id = ?";
    
    db.get(query, [data.sensorId], (err, sensor) => {
      if (err || !sensor) return;
      
      let alertType = null;
      let alertMessage = null;
      
      if (sensor.min_value !== null && data.value < sensor.min_value) {
        alertType = 'low_value';
        alertMessage = `${sensor.name} reading (${data.value}${sensor.unit}) is below minimum threshold (${sensor.min_value}${sensor.unit})`;
      } else if (sensor.max_value !== null && data.value > sensor.max_value) {
        alertType = 'high_value';
        alertMessage = `${sensor.name} reading (${data.value}${sensor.unit}) is above maximum threshold (${sensor.max_value}${sensor.unit})`;
      }
      
      if (data.quality === 'poor' || data.quality === 'error') {
        alertType = 'sensor_quality';
        alertMessage = `${sensor.name} is reporting poor data quality`;
      }
      
      if (alertType) {
        this.createAlert(alertType, alertMessage, sensor.station_id, sensor.id);
      }
    });
  }

  createAlert(type, message, stationId, sensorId) {
    const db = database.getDatabase();
    const query = `INSERT INTO alerts (type, severity, title, message, station_id, sensor_id) 
                   VALUES (?, ?, ?, ?, ?, ?)`;
    
    const severity = type === 'sensor_quality' ? 'warning' : 'high';
    const title = type === 'sensor_quality' ? 'Sensor Quality Issue' : 'Sensor Reading Alert';
    
    db.run(query, [type, severity, title, message, stationId, sensorId], (err) => {
      if (err) {
        console.error('Error creating alert:', err);
      } else {
        if (this.io) {
          this.io.emit('new_alert', {
            type,
            severity,
            title,
            message,
            station_id: stationId,
            sensor_id: sensorId,
            timestamp: new Date().toISOString()
          });
        }
      }
    });
  }

  sendCommand(deviceId, command, value) {
    switch (this.connectionType) {
      case 'serial':
        if (this.serialPort) {
          const commandData = JSON.stringify({ deviceId, command, value });
          this.serialPort.write(commandData + '\n');
        }
        break;
      case 'mqtt':
        if (this.mqttClient) {
          const topic = `actuators/${deviceId}/command`;
          const payload = JSON.stringify({ command, value });
          this.mqttClient.publish(topic, payload);
        }
        break;
      case 'http':
        const axios = require('axios');
        break;
    }
  }

  stopSensorManager() {
    this.isRunning = false;
    
    if (this.serialPort) {
      this.serialPort.close();
    }
    
    if (this.mqttClient) {
      this.mqttClient.end();
    }
    
    console.log('🛑 Sensor manager stopped');
  }
}

module.exports = new RealSensorManager(); 