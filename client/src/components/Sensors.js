import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const zeroSensors = Array.from({ length: 5 }, (_, i) => ({
  id: i + 1,
  name: `Capteur ${i + 1}`,
  type: '',
  station_name: '',
  zone_name: '',
  unit: '',
  status: 'inactive',
}));

const Sensors = () => {
  const [sensors] = useState(zeroSensors);
  const [loading] = useState(false);

  const getStatusClass = (status) => {
    switch (status) {
      case 'active': return 'status-online';
      case 'inactive': return 'status-offline';
      case 'maintenance': return 'status-maintenance';
      default: return 'status-offline';
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'active': return 'actif';
      case 'inactive': return 'inactif';
      case 'maintenance': return 'maintenance';
      default: return 'inactif';
    }
  };

  const translateSensorType = (type) => {
    if (!type) return '---';
    switch (type) {
      case 'soil_moisture': return 'humidité du sol';
      case 'temperature': return 'température';
      case 'water_level': return 'niveau d\'eau';
      case 'pressure': return 'pression';
      default: return type.replace('_', ' ');
    }
  };

  const getSensorTypeIcon = (type) => {
    switch (type) {
      case 'soil_moisture': return '💧';
      case 'temperature': return '🌡️';
      case 'water_level': return '🏊';
      case 'pressure': return '⚡';
      default: return '📊';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>📊 Surveillance des capteurs</h1>
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Tous les capteurs</h2>
        </div>
        <div className="card-body">
          <table className="table">
            <thead>
              <tr>
                <th>Capteur</th>
                <th>Type</th>
                <th>Station</th>
                <th>Zone</th>
                <th>Valeur actuelle</th>
                <th>État</th>
                <th>Dernière mise à jour</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map(sensor => (
                <tr key={sensor.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>{getSensorTypeIcon(sensor.type)}</span>
                      <span style={{ fontWeight: '600' }}>{sensor.name}</span>
                    </div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{translateSensorType(sensor.type)}</td>
                  <td>{sensor.station_name || '---'}</td>
                  <td>{sensor.zone_name || '---'}</td>
                  <td><span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--gray-600)' }}>---</span></td>
                  <td><span className={`status ${getStatusClass(sensor.status)}`}>{translateStatus(sensor.status)}</span></td>
                  <td>---</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div style={{ marginTop: '1.5rem' }}>
        <div className="dashboard-grid">
          {['soil_moisture', 'temperature', 'water_level', 'pressure'].map(type => (
            <div key={type} className="stat-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem' }}>{getSensorTypeIcon(type)}</span>
                <span style={{ fontSize: '1.1rem', fontWeight: '600', textTransform: 'capitalize' }}>{translateSensorType(type)}</span>
              </div>
              <div className="stat-value">0/0</div>
              <div className="stat-label">Capteurs actifs</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Sensors; 