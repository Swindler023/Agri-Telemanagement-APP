const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'agricultural.db');

class Database {
  constructor() {
    this.db = null;
  }

  initializeDatabase() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(DB_PATH, (err) => {
        if (err) {
          console.error('Error opening database:', err);
          reject(err);
        } else {
          console.log('Connected to SQLite database');
          this.createTables()
            .then(() => resolve())
            .catch(reject);
        }
      });
    });
  }

  createTables() {
    return new Promise((resolve, reject) => {
      const tables = [
        `CREATE TABLE IF NOT EXISTS pumping_stations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          location TEXT NOT NULL,
          latitude REAL,
          longitude REAL,
          capacity REAL NOT NULL,
          status TEXT DEFAULT 'offline',
          scada_system_id TEXT NOT NULL,
          scada_ip_address TEXT,
          scada_port INTEGER DEFAULT 502,
          plc_type TEXT,
          communication_protocol TEXT DEFAULT 'Modbus TCP',
          installation_date DATE,
          last_maintenance DATE,
          power_consumption REAL,
          efficiency REAL DEFAULT 85.0,
          operating_hours INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,

        `CREATE TABLE IF NOT EXISTS scada_control_points (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          station_id INTEGER,
          tag_name TEXT NOT NULL,
          description TEXT,
          data_type TEXT NOT NULL,
          register_address INTEGER,
          current_value REAL,
          unit TEXT,
          alarm_high REAL,
          alarm_low REAL,
          last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (station_id) REFERENCES pumping_stations (id)
        )`,

        `CREATE TABLE IF NOT EXISTS irrigation_zones (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          station_id INTEGER,
          name TEXT NOT NULL,
          area REAL NOT NULL,
          crop_type TEXT,
          soil_type TEXT,
          water_requirement REAL,
          status TEXT DEFAULT 'inactive',
          valve_control_tag TEXT,
          flow_meter_tag TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (station_id) REFERENCES pumping_stations (id)
        )`,

        `CREATE TABLE IF NOT EXISTS sensors (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          station_id INTEGER,
          zone_id INTEGER,
          type TEXT NOT NULL,
          name TEXT NOT NULL,
          unit TEXT NOT NULL,
          min_value REAL,
          max_value REAL,
          status TEXT DEFAULT 'active',
          scada_tag TEXT,
          calibration_date DATE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (station_id) REFERENCES pumping_stations (id),
          FOREIGN KEY (zone_id) REFERENCES irrigation_zones (id)
        )`,

        `CREATE TABLE IF NOT EXISTS sensor_readings (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          sensor_id INTEGER,
          value REAL NOT NULL,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          quality TEXT DEFAULT 'good',
          FOREIGN KEY (sensor_id) REFERENCES sensors (id)
        )`,

        `CREATE TABLE IF NOT EXISTS irrigation_schedules (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          zone_id INTEGER,
          name TEXT NOT NULL,
          start_time TIME NOT NULL,
          duration INTEGER NOT NULL,
          frequency TEXT NOT NULL,
          days_of_week TEXT,
          water_amount REAL,
          status TEXT DEFAULT 'active',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (zone_id) REFERENCES irrigation_zones (id)
        )`,

        `CREATE TABLE IF NOT EXISTS pump_operations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          station_id INTEGER,
          operation TEXT NOT NULL,
          flow_rate REAL,
          pressure REAL,
          power_consumption REAL,
          duration INTEGER,
          timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
          notes TEXT,
          FOREIGN KEY (station_id) REFERENCES pumping_stations (id)
        )`,

        `CREATE TABLE IF NOT EXISTS alerts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL,
          severity TEXT NOT NULL,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          station_id INTEGER,
          sensor_id INTEGER,
          acknowledged BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          acknowledged_at DATETIME,
          FOREIGN KEY (station_id) REFERENCES pumping_stations (id),
          FOREIGN KEY (sensor_id) REFERENCES sensors (id)
        )`,

        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          role TEXT DEFAULT 'operator',
          full_name TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          last_login DATETIME
        )`
      ];

      let completed = 0;
      const total = tables.length;

      tables.forEach((tableSQL) => {
        this.db.run(tableSQL, (err) => {
          if (err) {
            console.error('Error creating table:', err);
            reject(err);
            return;
          }
          
          completed++;
          if (completed === total) {
            this.insertSampleData()
              .then(() => {
                console.log('Database tables created successfully');
                resolve();
              })
              .catch(reject);
          }
        });
      });
    });
  }

  insertSampleData() {
    return new Promise((resolve, reject) => {
      const stations = [
        ['Station Alpha', 'Zone Nord - Secteur A', 35.7796, -5.8114, 1200.0, 'online', 'SCADA-001', '192.168.1.10', 502, 'Siemens S7-1200', 'Modbus TCP', 2500.0, 89.5, 12450],
        ['Station Beta', 'Zone Sud - Secteur B', 35.7596, -5.8314, 950.0, 'online', 'SCADA-002', '192.168.1.11', 502, 'Allen Bradley CompactLogix', 'EtherNet/IP', 2100.0, 87.2, 8920],
        ['Station Gamma', 'Zone Est - Secteur C', 35.7896, -5.7914, 800.0, 'online', 'SCADA-003', '192.168.1.12', 502, 'Schneider Modicon M340', 'Modbus TCP', 1800.0, 91.1, 15680],
        ['Station Delta', 'Zone Ouest - Secteur D', 35.7696, -5.8514, 1100.0, 'maintenance', 'SCADA-004', '192.168.1.13', 502, 'ABB AC800M', 'PROFINET', 2400.0, 88.7, 9340],
        ['Station Epsilon', 'Zone Centrale - Secteur E', 35.7746, -5.8264, 750.0, 'online', 'SCADA-005', '192.168.1.14', 502, 'Mitsubishi FX5U', 'CC-Link IE', 1650.0, 92.3, 6720]
      ];

      const stationQuery = `INSERT OR IGNORE INTO pumping_stations 
        (name, location, latitude, longitude, capacity, status, scada_system_id, scada_ip_address, scada_port, plc_type, communication_protocol, power_consumption, efficiency, operating_hours) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      let completed = 0;
      const totalOperations = stations.length + 12 + 20 + 25;

      const checkComplete = () => {
        completed++;
        if (completed === totalOperations) {
          console.log('Sample data inserted successfully');
          resolve();
        }
      };

      stations.forEach((station) => {
        this.db.run(stationQuery, station, (err) => {
          if (err) {
            console.error('Error inserting station:', err);
            reject(err);
            return;
          }
          checkComplete();
        });
      });

      const zones = [
        [1, 'Zone Alpha-1', 65.0, 'Tomatoes', 'Clay', 28.0, 'active', 'VLV_A1', 'FLOW_A1'],
        [1, 'Zone Alpha-2', 45.0, 'Peppers', 'Lime', 22.0, 'active', 'VLV_A2', 'FLOW_A2'],
        [1, 'Zone Alpha-3', 35.0, 'Eggplants', 'Sand', 25.0, 'inactive', 'VLV_A3', 'FLOW_A3'],
        [2, 'Zone Beta-1', 55.0, 'Corn', 'Lime', 18.0, 'active', 'VLV_B1', 'FLOW_B1'],
        [2, 'Zone Beta-2', 40.0, 'Wheat', 'Clay', 15.0, 'active', 'VLV_B2', 'FLOW_B2'],
        [3, 'Zone Gamma-1', 50.0, 'Lettuce', 'Lime', 30.0, 'active', 'VLV_G1', 'FLOW_G1'],
        [3, 'Zone Gamma-2', 30.0, 'Spinach', 'Sand', 32.0, 'active', 'VLV_G2', 'FLOW_G2'],
        [4, 'Zone Delta-1', 60.0, 'Cucumbers', 'Lime', 35.0, 'inactive', 'VLV_D1', 'FLOW_D1'],
        [4, 'Zone Delta-2', 45.0, 'Zucchini', 'Clay', 28.0, 'inactive', 'VLV_D2', 'FLOW_D2'],
        [4, 'Zone Delta-3', 25.0, 'Radishes', 'Sand', 20.0, 'inactive', 'VLV_D3', 'FLOW_D3'],
        [5, 'Zone Epsilon-1', 40.0, 'Carrots', 'Lime', 22.0, 'active', 'VLV_E1', 'FLOW_E1'],
        [5, 'Zone Epsilon-2', 35.0, 'Beets', 'Clay', 24.0, 'active', 'VLV_E2', 'FLOW_E2']
      ];

      const zoneQuery = `INSERT OR IGNORE INTO irrigation_zones 
        (station_id, name, area, crop_type, soil_type, water_requirement, status, valve_control_tag, flow_meter_tag) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      zones.forEach((zone) => {
        this.db.run(zoneQuery, zone, (err) => {
          if (err) {
            console.error('Error inserting zone:', err);
            reject(err);
            return;
          }
          checkComplete();
        });
      });

      const sensors = [
        [1, 1, 'soil_moisture', 'Soil Moisture Alpha-1', '%', 0, 100, 'active', 'AI_SOIL_A1'],
        [1, 1, 'temperature', 'Temperature Alpha-1', '°C', -10, 50, 'active', 'AI_TEMP_A1'],
        [1, 2, 'soil_moisture', 'Soil Moisture Alpha-2', '%', 0, 100, 'active', 'AI_SOIL_A2'],
        [1, null, 'water_level', 'Reservoir Level Alpha', 'm', 0, 15, 'active', 'AI_LEVEL_A'],
        [1, null, 'pressure', 'Pump Pressure Alpha', 'bar', 0, 12, 'active', 'AI_PRESS_A'],
        [2, 4, 'soil_moisture', 'Soil Moisture Beta-1', '%', 0, 100, 'active', 'AI_SOIL_B1'],
        [2, 5, 'soil_moisture', 'Soil Moisture Beta-2', '%', 0, 100, 'active', 'AI_SOIL_B2'],
        [2, null, 'water_level', 'Reservoir Level Beta', 'm', 0, 12, 'active', 'AI_LEVEL_B'],
        [2, null, 'pressure', 'Pump Pressure Beta', 'bar', 0, 10, 'active', 'AI_PRESS_B'],
        [2, null, 'temperature', 'Motor Temperature Beta', '°C', 0, 80, 'active', 'AI_MOTOR_B'],
        [3, 6, 'soil_moisture', 'Soil Moisture Gamma-1', '%', 0, 100, 'active', 'AI_SOIL_G1'],
        [3, 7, 'soil_moisture', 'Soil Moisture Gamma-2', '%', 0, 100, 'active', 'AI_SOIL_G2'],
        [3, null, 'water_level', 'Reservoir Level Gamma', 'm', 0, 10, 'active', 'AI_LEVEL_G'],
        [3, null, 'pressure', 'Pump Pressure Gamma', 'bar', 0, 8, 'active', 'AI_PRESS_G'],
        [4, 8, 'soil_moisture', 'Soil Moisture Delta-1', '%', 0, 100, 'maintenance', 'AI_SOIL_D1'],
        [4, null, 'water_level', 'Reservoir Level Delta', 'm', 0, 14, 'maintenance', 'AI_LEVEL_D'],
        [4, null, 'pressure', 'Pump Pressure Delta', 'bar', 0, 11, 'maintenance', 'AI_PRESS_D'],
        [5, 11, 'soil_moisture', 'Soil Moisture Epsilon-1', '%', 0, 100, 'active', 'AI_SOIL_E1'],
        [5, 12, 'soil_moisture', 'Soil Moisture Epsilon-2', '%', 0, 100, 'active', 'AI_SOIL_E2'],
        [5, null, 'water_level', 'Reservoir Level Epsilon', 'm', 0, 9, 'active', 'AI_LEVEL_E']
      ];

      const sensorQuery = `INSERT OR IGNORE INTO sensors 
        (station_id, zone_id, type, name, unit, min_value, max_value, status, scada_tag) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      sensors.forEach((sensor) => {
        this.db.run(sensorQuery, sensor, (err) => {
          if (err) {
            console.error('Error inserting sensor:', err);
            reject(err);
            return;
          }
          checkComplete();
        });
      });

      const controlPoints = [
        [1, 'PUMP_STATUS_A', 'Main Pump Status', 'BOOL', 1000, 1, '', null, null],
        [1, 'PUMP_SPEED_A', 'Pump Speed (Hz)', 'REAL', 1001, 45.5, 'Hz', 60, 30],
        [1, 'FLOW_RATE_A', 'Total Flow Rate', 'REAL', 1002, 285.7, 'L/min', 400, 50],
        [1, 'POWER_CONSUMPTION_A', 'Power Consumption', 'REAL', 1003, 2.45, 'kW', 3, 0.5],
        [1, 'ALARM_STATUS_A', 'Alarm Status', 'BOOL', 1004, 0, '', null, null],
        [2, 'PUMP_STATUS_B', 'Main Pump Status', 'BOOL', 2000, 1, '', null, null],
        [2, 'PUMP_SPEED_B', 'Pump Speed (Hz)', 'REAL', 2001, 42.3, 'Hz', 60, 30],
        [2, 'FLOW_RATE_B', 'Total Flow Rate', 'REAL', 2002, 220.4, 'L/min', 350, 40],
        [2, 'POWER_CONSUMPTION_B', 'Power Consumption', 'REAL', 2003, 2.1, 'kW', 2.8, 0.4],
        [2, 'VIBRATION_B', 'Motor Vibration', 'REAL', 2004, 1.2, 'mm/s', 3, 0],
        [3, 'PUMP_STATUS_G', 'Main Pump Status', 'BOOL', 3000, 1, '', null, null],
        [3, 'PUMP_SPEED_G', 'Pump Speed (Hz)', 'REAL', 3001, 48.1, 'Hz', 60, 30],
        [3, 'FLOW_RATE_G', 'Total Flow Rate', 'REAL', 3002, 195.8, 'L/min', 300, 35],
        [3, 'POWER_CONSUMPTION_G', 'Power Consumption', 'REAL', 3003, 1.85, 'kW', 2.5, 0.3],
        [3, 'TANK_LEVEL_G', 'Tank Level', 'REAL', 3004, 7.2, 'm', 9, 2],
        [4, 'PUMP_STATUS_D', 'Main Pump Status', 'BOOL', 4000, 0, '', null, null],
        [4, 'PUMP_SPEED_D', 'Pump Speed (Hz)', 'REAL', 4001, 0, 'Hz', 60, 30],
        [4, 'FLOW_RATE_D', 'Total Flow Rate', 'REAL', 4002, 0, 'L/min', 380, 45],
        [4, 'MAINTENANCE_MODE_D', 'Maintenance Mode', 'BOOL', 4003, 1, '', null, null],
        [4, 'FAULT_CODE_D', 'Fault Code', 'INT', 4004, 205, '', null, null],
        [5, 'PUMP_STATUS_E', 'Main Pump Status', 'BOOL', 5000, 1, '', null, null],
        [5, 'PUMP_SPEED_E', 'Pump Speed (Hz)', 'REAL', 5001, 50.2, 'Hz', 60, 30],
        [5, 'FLOW_RATE_E', 'Total Flow Rate', 'REAL', 5002, 165.3, 'L/min', 280, 30],
        [5, 'POWER_CONSUMPTION_E', 'Power Consumption', 'REAL', 5003, 1.62, 'kW', 2.2, 0.2],
        [5, 'EFFICIENCY_E', 'Pump Efficiency', 'REAL', 5004, 92.3, '%', 100, 80]
      ];

      const controlPointQuery = `INSERT OR IGNORE INTO scada_control_points 
        (station_id, tag_name, description, data_type, register_address, current_value, unit, alarm_high, alarm_low) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      controlPoints.forEach((point) => {
        this.db.run(controlPointQuery, point, (err) => {
          if (err) {
            console.error('Error inserting control point:', err);
            reject(err);
            return;
          }
          checkComplete();
        });
      });
    });
  }

  getDatabase() {
    return this.db;
  }

  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error('Error closing database:', err);
        } else {
          console.log('Database connection closed');
        }
      });
    }
  }
}

const database = new Database();

module.exports = database; 