const cron = require('node-cron');
const database = require('../database/db');

class AutomationEngine {
  constructor() {
    this.isRunning = false;
    this.scheduledTasks = [];
    this.io = null;
  }

  startAutomation(io) {
    this.io = io;
    this.isRunning = true;
    
    console.log('🤖 Starting automation engine...');
    
    const scheduleTask = cron.schedule('* * * * *', () => {
      this.checkIrrigationSchedules();
    });
    
    this.scheduledTasks.push(scheduleTask);
    console.log('🚀 Automation engine started');
  }

  checkIrrigationSchedules() {
    if (!this.isRunning) return;
    
    const db = database.getDatabase();
    const now = new Date();
    const currentTime = now.toTimeString().substring(0, 5);
    
    const query = `
      SELECT sch.*, iz.name as zone_name
      FROM irrigation_schedules sch
      JOIN irrigation_zones iz ON sch.zone_id = iz.id
      WHERE sch.status = 'active' AND sch.start_time = ?
    `;
    
    db.all(query, [currentTime], (err, schedules) => {
      if (err) {
        console.error('Error checking schedules:', err);
        return;
      }
      
      schedules.forEach(schedule => {
        this.startIrrigation(schedule);
      });
    });
  }

  startIrrigation(schedule) {
    const db = database.getDatabase();
    
    console.log(`💧 Starting irrigation for ${schedule.zone_name}`);
    
    const updateQuery = `
      UPDATE irrigation_zones 
      SET status = 'active', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    db.run(updateQuery, [schedule.zone_id], (err) => {
      if (err) {
        console.error('Error starting irrigation:', err);
        return;
      }
      
      if (this.io) {
        this.io.emit('irrigation_started', {
          zone_id: schedule.zone_id,
          zone_name: schedule.zone_name,
          duration: schedule.duration,
          timestamp: new Date().toISOString()
        });
      }
      
      setTimeout(() => {
        this.stopIrrigation(schedule.zone_id, schedule.zone_name);
      }, schedule.duration * 60 * 1000);
    });
  }

  stopIrrigation(zoneId, zoneName) {
    const db = database.getDatabase();
    
    console.log(`🛑 Stopping irrigation for ${zoneName}`);
    
    const updateQuery = `
      UPDATE irrigation_zones 
      SET status = 'inactive', updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    
    db.run(updateQuery, [zoneId], (err) => {
      if (err) {
        console.error('Error stopping irrigation:', err);
        return;
      }
      
      if (this.io) {
        this.io.emit('irrigation_stopped', {
          zone_id: zoneId,
          zone_name: zoneName,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  stopAutomation() {
    this.isRunning = false;
    this.scheduledTasks.forEach(task => task.destroy());
    this.scheduledTasks = [];
    console.log('🛑 Automation engine stopped');
  }
}

module.exports = new AutomationEngine(); 