const express = require('express');
const router = express.Router();
const database = require('../database/db');

router.get('/zones', (req, res) => {
  const db = database.getDatabase();
  const query = `
    SELECT iz.*, ps.name as station_name, ps.status as station_status
    FROM irrigation_zones iz
    LEFT JOIN pumping_stations ps ON iz.station_id = ps.id
    ORDER BY ps.name, iz.name
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching irrigation zones:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(rows);
    }
  });
});

router.get('/zones/:id', (req, res) => {
  const db = database.getDatabase();
  const zoneId = req.params.id;
  
  const query = `
    SELECT iz.*, ps.name as station_name, ps.status as station_status
    FROM irrigation_zones iz
    LEFT JOIN pumping_stations ps ON iz.station_id = ps.id
    WHERE iz.id = ?
  `;
  
  db.get(query, [zoneId], (err, row) => {
    if (err) {
      console.error('Error fetching irrigation zone:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (!row) {
      res.status(404).json({ error: 'Irrigation zone not found' });
    } else {
      res.json(row);
    }
  });
});

router.post('/zones', (req, res) => {
  const db = database.getDatabase();
  const { 
    station_id, 
    name, 
    area, 
    crop_type, 
    soil_type, 
    water_requirement,
    status = 'inactive' 
  } = req.body;
  
  if (!station_id || !name || !area) {
    return res.status(400).json({ 
      error: 'Station ID, name, and area are required' 
    });
  }
  
  const query = `
    INSERT INTO irrigation_zones (station_id, name, area, crop_type, soil_type, water_requirement, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [station_id, name, area, crop_type, soil_type, water_requirement, status], function(err) {
    if (err) {
      console.error('Error creating irrigation zone:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.status(201).json({ 
        id: this.lastID,
        message: 'Irrigation zone created successfully'
      });
    }
  });
});

router.patch('/zones/:id/status', (req, res) => {
  const db = database.getDatabase();
  const zoneId = req.params.id;
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }
  
  const query = `
    UPDATE irrigation_zones 
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(query, [status, zoneId], function(err) {
    if (err) {
      console.error('Error updating zone status:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Irrigation zone not found' });
    } else {
      res.json({ message: 'Zone status updated successfully' });
    }
  });
});

router.get('/schedules', (req, res) => {
  const db = database.getDatabase();
  const query = `
    SELECT 
      sch.*,
      iz.name as zone_name,
      iz.area as zone_area,
      ps.name as station_name
    FROM irrigation_schedules sch
    LEFT JOIN irrigation_zones iz ON sch.zone_id = iz.id
    LEFT JOIN pumping_stations ps ON iz.station_id = ps.id
    ORDER BY ps.name, iz.name, sch.start_time
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching irrigation schedules:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(rows);
    }
  });
});

router.get('/zones/:id/schedules', (req, res) => {
  const db = database.getDatabase();
  const zoneId = req.params.id;
  
  const query = `
    SELECT *
    FROM irrigation_schedules
    WHERE zone_id = ?
    ORDER BY start_time
  `;
  
  db.all(query, [zoneId], (err, rows) => {
    if (err) {
      console.error('Error fetching zone schedules:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(rows);
    }
  });
});

router.post('/schedules', (req, res) => {
  const db = database.getDatabase();
  const { 
    zone_id, 
    name, 
    start_time, 
    duration, 
    frequency, 
    days_of_week,
    water_amount,
    status = 'active' 
  } = req.body;
  
  if (!zone_id || !name || !start_time || !duration || !frequency) {
    return res.status(400).json({ 
      error: 'Zone ID, name, start time, duration, and frequency are required' 
    });
  }
  
  const query = `
    INSERT INTO irrigation_schedules 
    (zone_id, name, start_time, duration, frequency, days_of_week, water_amount, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [zone_id, name, start_time, duration, frequency, days_of_week, water_amount, status], function(err) {
    if (err) {
      console.error('Error creating irrigation schedule:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.status(201).json({ 
        id: this.lastID,
        message: 'Irrigation schedule created successfully'
      });
    }
  });
});

router.put('/schedules/:id', (req, res) => {
  const db = database.getDatabase();
  const scheduleId = req.params.id;
  const { 
    zone_id, 
    name, 
    start_time, 
    duration, 
    frequency, 
    days_of_week,
    water_amount,
    status 
  } = req.body;
  
  const query = `
    UPDATE irrigation_schedules 
    SET zone_id = ?, name = ?, start_time = ?, duration = ?, 
        frequency = ?, days_of_week = ?, water_amount = ?, status = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(query, [
    zone_id, name, start_time, duration, frequency, 
    days_of_week, water_amount, status, scheduleId
  ], function(err) {
    if (err) {
      console.error('Error updating irrigation schedule:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Irrigation schedule not found' });
    } else {
      res.json({ message: 'Schedule updated successfully' });
    }
  });
});

router.patch('/schedules/:id/status', (req, res) => {
  const db = database.getDatabase();
  const scheduleId = req.params.id;
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ error: 'Status is required' });
  }
  
  const query = `
    UPDATE irrigation_schedules 
    SET status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(query, [status, scheduleId], function(err) {
    if (err) {
      console.error('Error updating schedule status:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Schedule not found' });
    } else {
      res.json({ message: 'Schedule status updated successfully' });
    }
  });
});

router.post('/zones/:id/irrigate', (req, res) => {
  const db = database.getDatabase();
  const zoneId = req.params.id;
  const { duration, water_amount } = req.body;
  
  if (!duration) {
    return res.status(400).json({ error: 'Duration is required' });
  }
  
  const updateQuery = `
    UPDATE irrigation_zones 
    SET status = 'active', updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  
  db.run(updateQuery, [zoneId], function(err) {
    if (err) {
      console.error('Error starting irrigation:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Zone not found' });
    } else {
      const logQuery = `
        INSERT INTO pump_operations (station_id, operation, duration, notes)
        SELECT iz.station_id, 'Manual Irrigation', ?, 'Manual irrigation for zone ' || iz.name
        FROM irrigation_zones iz WHERE iz.id = ?
      `;
      
      db.run(logQuery, [duration, zoneId], (logErr) => {
        if (logErr) {
          console.error('Error logging irrigation:', logErr);
        }
      });
      
      res.json({ 
        message: 'Manual irrigation started successfully',
        duration: duration,
        water_amount: water_amount
      });
    }
  });
});

router.delete('/schedules/:id', (req, res) => {
  const db = database.getDatabase();
  const scheduleId = req.params.id;
  
  const query = 'DELETE FROM irrigation_schedules WHERE id = ?';
  
  db.run(query, [scheduleId], function(err) {
    if (err) {
      console.error('Error deleting schedule:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (this.changes === 0) {
      res.status(404).json({ error: 'Schedule not found' });
    } else {
      res.json({ message: 'Schedule deleted successfully' });
    }
  });
});

module.exports = router; 