const express = require('express');
const router = express.Router();
const database = require('../database/db');

router.get('/', (req, res) => {
  const db = database.getDatabase();
  const query = `
    SELECT s.*, ps.name as station_name, iz.name as zone_name
    FROM sensors s
    LEFT JOIN pumping_stations ps ON s.station_id = ps.id
    LEFT JOIN irrigation_zones iz ON s.zone_id = iz.id
    ORDER BY s.station_id, s.type, s.name
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching sensors:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(rows);
    }
  });
});

router.get('/:id', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  
  const query = `
    SELECT s.*, ps.name as station_name, iz.name as zone_name
    FROM sensors s
    LEFT JOIN pumping_stations ps ON s.station_id = ps.id
    LEFT JOIN irrigation_zones iz ON s.zone_id = iz.id
    WHERE s.id = ?
  `;
  
  db.get(query, [sensorId], (err, row) => {
    if (err) {
      console.error('Error fetching sensor:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (!row) {
      res.status(404).json({ error: 'Sensor not found' });
    } else {
      res.json(row);
    }
  });
});

router.get('/:id/readings', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  const limit = req.query.limit || 100;
  
  const query = `
    SELECT *
    FROM sensor_readings
    WHERE sensor_id = ?
    ORDER BY timestamp DESC
    LIMIT ?
  `;
  
  db.all(query, [sensorId, limit], (err, rows) => {
    if (err) {
      console.error('Error fetching sensor readings:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(rows);
    }
  });
});

router.get('/:id/stats', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  const { hours = 24 } = req.query;
  
  const query = `
    SELECT 
      COUNT(*) as reading_count,
      AVG(value) as avg_value,
      MIN(value) as min_value,
      MAX(value) as max_value,
      MIN(timestamp) as first_reading,
      MAX(timestamp) as last_reading
    FROM sensor_readings
    WHERE sensor_id = ?
      AND timestamp >= datetime('now', '-' || ? || ' hours')
  `;
  
  db.get(query, [sensorId, hours], (err, row) => {
    if (err) {
      console.error('Error fetching sensor stats:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(row);
    }
  });
});

router.post('/', (req, res) => {
  const db = database.getDatabase();
  const { 
    station_id, 
    zone_id, 
    type, 
    name, 
    unit, 
    min_value = 0, 
    max_value = 100, 
    status = 'active' 
  } = req.body;
  
  if (!station_id || !type || !name || !unit) {
    return res.status(400).json({ 
      error: 'Station ID, type, name, and unit are required' 
    });
  }
  
  const query = `
    INSERT INTO sensors (station_id, zone_id, type, name, unit, min_value, max_value, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [station_id, zone_id, type, name, unit, min_value, max_value, status], function(err) {
    if (err) {
      console.error('Error creating sensor:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.status(201).json({ 
        id: this.lastID,
        message: 'Sensor created successfully'
      });
    }
  });
});

router.post('/:id/readings', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  const { value, quality = 'good' } = req.body;
  
  if (value === undefined) {
    return res.status(400).json({ error: 'Value is required' });
  }
  
  const query = `
    INSERT INTO sensor_readings (sensor_id, value, quality)
    VALUES (?, ?, ?)
  `;
  
  db.run(query, [sensorId, value, quality], function(err) {
    if (err) {
      console.error('Error adding sensor reading:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.status(201).json({ 
        id: this.lastID,
        message: 'Reading added successfully'
      });
    }
  });
});

router.put('/:id', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  const { 
    station_id, 
    zone_id, 
    type, 
    name, 
    unit, 
    min_value, 
    max_value, 
    status,
    calibration_date 
  } = req.body;
  
  const query = `
    UPDATE sensors 
    SET station_id = ?, zone_id = ?, type = ?, name = ?, unit = ?, 
        min_value = ?, max_value = ?, status = ?, calibration_date = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(query, [
    station_id, zone_id, type, name, unit, 
    min_value, max_value, status, calibration_date, sensorId
  ], function(err) {
    if (err) {
      console.error('Error updating sensor:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Sensor not found' });
    } else {
      res.json({ message: 'Sensor updated successfully' });
    }
  });
});

router.patch('/:id/status', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }
  
  const query = `
    UPDATE sensors 
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(query, [status, sensorId], function(err) {
    if (err) {
      console.error('Error updating sensor status:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Sensor not found' });
    } else {
      res.json({ message: 'Sensor status updated successfully' });
    }
  });
});

router.post('/:id/calibrate', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  const { reference_value, measured_value } = req.body;
  
  if (!reference_value || !measured_value) {
    return res.status(400).json({ 
      error: 'Reference value and measured value are required' 
    });
  }
  
  const calibrationFactor = reference_value / measured_value;
  const calibrationDate = new Date().toISOString().split('T')[0];
  
  const query = `
    UPDATE sensors 
    SET calibration_date = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(query, [calibrationDate, sensorId], function(err) {
    if (err) {
      console.error('Error calibrating sensor:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Sensor not found' });
    } else {
      res.json({ 
        message: 'Sensor calibrated successfully',
        calibration_factor: calibrationFactor,
        calibration_date: calibrationDate
      });
    }
  });
});

router.delete('/:id', (req, res) => {
  const db = database.getDatabase();
  const sensorId = req.params.id;
  
  db.serialize(() => {
    db.run('DELETE FROM sensor_readings WHERE sensor_id = ?', [sensorId], (err) => {
      if (err) {
        console.error('Error deleting sensor readings:', err);
        return res.status(500).json({ error: 'Internal server error' });
      }
      
      db.run('DELETE FROM sensors WHERE id = ?', [sensorId], function(err) {
        if (err) {
          console.error('Error deleting sensor:', err);
          res.status(500).json({ error: 'Internal server error' });
        } else if (this.changes === 0) {
          res.status(404).json({ error: 'Sensor not found' });
        } else {
          res.json({ message: 'Sensor deleted successfully' });
        }
      });
    });
  });
});

router.get('/type/:type', (req, res) => {
  const db = database.getDatabase();
  const sensorType = req.params.type;
  
  const query = `
    SELECT 
      s.*,
      ps.name as station_name,
      iz.name as zone_name,
      sr.value as latest_value,
      sr.timestamp as latest_reading
    FROM sensors s
    LEFT JOIN pumping_stations ps ON s.station_id = ps.id
    LEFT JOIN irrigation_zones iz ON s.zone_id = iz.id
    LEFT JOIN (
      SELECT sensor_id, value, timestamp,
             ROW_NUMBER() OVER (PARTITION BY sensor_id ORDER BY timestamp DESC) as rn
      FROM sensor_readings
    ) sr ON s.id = sr.sensor_id AND sr.rn = 1
    WHERE s.type = ?
    ORDER BY s.station_id, s.name
  `;
  
  db.all(query, [sensorType], (err, rows) => {
    if (err) {
      console.error('Error fetching sensors by type:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(rows);
    }
  });
});

module.exports = router; 