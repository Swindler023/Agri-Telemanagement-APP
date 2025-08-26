const express = require('express');
const router = express.Router();
const database = require('../database/db');

router.get('/', async (req, res) => {
  try {
    const db = database.getDatabase();
    
    const query = `
      SELECT 
        ps.*,
        COUNT(DISTINCT iz.id) as zone_count,
        COUNT(DISTINCT s.id) as sensor_count
      FROM pumping_stations ps
      LEFT JOIN irrigation_zones iz ON ps.id = iz.station_id
      LEFT JOIN sensors s ON ps.id = s.station_id
      GROUP BY ps.id
      ORDER BY ps.name
    `;
    
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error('Error fetching stations:', err);
        res.status(500).json({ error: 'Failed to fetch stations' });
        return;
      }
      res.json(rows);
    });
  } catch (error) {
    console.error('Error in stations route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/scada-data', async (req, res) => {
  try {
    const db = database.getDatabase();
    
    const query = `
      SELECT 
        station_id,
        tag_name,
        description,
        data_type,
        register_address,
        current_value,
        unit,
        alarm_high,
        alarm_low,
        last_updated
      FROM scada_control_points
      ORDER BY station_id, register_address
    `;
    
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error('Error fetching SCADA data:', err);
        res.status(500).json({ error: 'Failed to fetch SCADA data' });
        return;
      }
      
      const scadaData = {};
      rows.forEach(row => {
        if (!scadaData[row.station_id]) {
          scadaData[row.station_id] = [];
        }
        scadaData[row.station_id].push(row);
      });
      
      res.json(scadaData);
    });
  } catch (error) {
    console.error('Error in SCADA data route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const db = database.getDatabase();
    const stationId = req.params.id;
    
    const query = `
      SELECT ps.*, 
             COUNT(DISTINCT iz.id) as zone_count,
             COUNT(DISTINCT s.id) as sensor_count
      FROM pumping_stations ps
      LEFT JOIN irrigation_zones iz ON ps.id = iz.station_id
      LEFT JOIN sensors s ON ps.id = s.station_id
      WHERE ps.id = ?
      GROUP BY ps.id
    `;
    
    db.get(query, [stationId], (err, row) => {
      if (err) {
        console.error('Error fetching station:', err);
        res.status(500).json({ error: 'Failed to fetch station' });
        return;
      }
      
      if (!row) {
        res.status(404).json({ error: 'Station not found' });
        return;
      }
      
      res.json(row);
    });
  } catch (error) {
    console.error('Error in station detail route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const db = database.getDatabase();
    const stationId = req.params.id;
    const { status } = req.body;
    
    if (!status || !['online', 'offline', 'maintenance'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const query = `UPDATE pumping_stations SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
    
    db.run(query, [status, stationId], function(err) {
      if (err) {
        console.error('Error updating station status:', err);
        res.status(500).json({ error: 'Failed to update station status' });
        return;
      }
      
      if (this.changes === 0) {
        res.status(404).json({ error: 'Station not found' });
        return;
      }
      
      res.json({ message: 'Station status updated successfully' });
    });
  } catch (error) {
    console.error('Error in update station status route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.patch('/:id/scada/:tagName', async (req, res) => {
  try {
    const db = database.getDatabase();
    const stationId = req.params.id;
    const tagName = req.params.tagName;
    const { value } = req.body;
    
    const query = `
      UPDATE scada_control_points 
      SET current_value = ?, last_updated = CURRENT_TIMESTAMP 
      WHERE station_id = ? AND tag_name = ?
    `;
    
    db.run(query, [value, stationId, tagName], function(err) {
      if (err) {
        console.error('Error updating SCADA point:', err);
        res.status(500).json({ error: 'Failed to update SCADA point' });
        return;
      }
      
      if (this.changes === 0) {
        res.status(404).json({ error: 'SCADA point not found' });
        return;
      }
      
      res.json({ message: 'SCADA point updated successfully' });
    });
  } catch (error) {
    console.error('Error in update SCADA point route:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router; 