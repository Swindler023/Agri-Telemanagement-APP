import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const zeroZones = Array.from({ length: 3 }, (_, i) => ({
  id: i + 1,
  name: `Zone ${i + 1}`,
  station_name: '',
  crop_type: '',
  area: 0,
  status: 'inactive',
}));

const Irrigation = () => {
  const [zones] = useState(zeroZones);
  const [loading] = useState(false);

  const getStatusClass = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'inactive': return 'status-offline';
      default: return 'status-offline';
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'active': return 'actif';
      case 'inactive': return 'inactif';
      default: return 'inactif';
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 style={{ marginBottom: '2rem' }}>💧 Gestion de l'irrigation</h1>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-header">
          <h2 className="card-title">Zones d'irrigation</h2>
        </div>
        <div className="card-body">
          <table className="table">
            <thead>
              <tr>
                <th>Zone</th>
                <th>Station</th>
                <th>Culture</th>
                <th>Surface</th>
                <th>État</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {zones.map(zone => (
                <tr key={zone.id}>
                  <td style={{ fontWeight: '600' }}>{zone.name}</td>
                  <td>{zone.station_name || '---'}</td>
                  <td>{zone.crop_type || '---'}</td>
                  <td>{zone.area} ha</td>
                  <td><span className={`status ${getStatusClass(zone.status)}`}>{translateStatus(zone.status)}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary" style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }} disabled>5 min</button>
                      <button className="btn btn-success" style={{ fontSize: '0.875rem', padding: '0.25rem 0.5rem' }} disabled>15 min</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Irrigation; 