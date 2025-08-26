import React, { useState } from 'react';
import LoadingSpinner from './LoadingSpinner';

const zeroStations = Array.from({ length: 5 }, (_, i) => ({
  id: i + 1,
  name: `Station de pompage ${i + 1}`,
  location: '',
  status: 'offline',
  capacity: 0,
  efficiency: 0,
  scada_system_id: '',
  plc_type: '',
  communication_protocol: '',
  scada_ip_address: '',
  scada_port: '',
  operating_hours: 0,
  zone_count: 0,
  sensor_count: 0,
  installation_date: '',
  last_maintenance: '',
}));

const Stations = () => {
  const [stations] = useState(zeroStations);
  const [scadaData] = useState({});
  const [loading] = useState(false);
  const [selectedStation, setSelectedStation] = useState(null);

  const getStatusClass = (status) => {
    switch (status) {
      case 'online': return 'status-online';
      case 'offline': return 'status-offline';
      case 'maintenance': return 'status-maintenance';
      default: return 'status-offline';
    }
  };

  const translateStatus = (status) => {
    switch (status) {
      case 'online': return 'en ligne';
      case 'offline': return 'hors ligne';
      case 'maintenance': return 'maintenance';
      default: return 'hors ligne';
    }
  };

  const getScadaStatus = () => 'Déconnecté';

  const getEfficiencyColor = () => 'var(--danger-color)';

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="modern-stations-page">
      <h1 className="stations-title">🏭 Stations de pompage</h1>

      <div className="station-grid-modern">
        {stations.map(station => (
          <div key={station.id} className="station-card-modern">
            <div className="station-card-header-modern">
              <div className="station-info-modern">
                <h3 className="station-name-modern">{station.name}</h3>
                <p className="station-location-modern">📍 {station.location || '---'}</p>
                <div className="station-status-modern">
                  <span className={`status-badge-modern ${getStatusClass(station.status)}`}>{translateStatus(station.status)}</span>
                  <span className="scada-status-modern">SCADA: {getScadaStatus()}</span>
                </div>
              </div>
              <div className="station-metrics-modern">
                <div className="metric-modern">
                  <span className="metric-value-modern">0</span>
                  <span className="metric-label-modern">L/min</span>
                </div>
                <div className="metric-modern">
                  <span className="metric-value-modern" style={{ color: getEfficiencyColor() }}>0%</span>
                  <span className="metric-label-modern">Rendement</span>
                </div>
              </div>
            </div>
            <div className="station-card-body-modern">
              <div className="scada-info-modern">
                <div className="scada-detail-modern"><strong>Système SCADA:</strong> ---</div>
                <div className="scada-detail-modern"><strong>Automate:</strong> ---</div>
                <div className="scada-detail-modern"><strong>Protocole:</strong> ---</div>
                <div className="scada-detail-modern"><strong>Adresse IP:</strong> ---</div>
              </div>
              <div className="real-time-data-modern">
                <div className="data-row-modern"><span>Débit actuel:</span><span className="data-value-modern">0.0 L/min</span></div>
                <div className="data-row-modern"><span>Consommation:</span><span className="data-value-modern">0.00 kW</span></div>
                <div className="data-row-modern"><span>État pompe:</span><span className="data-value-modern pump-off">Arrêt</span></div>
                <div className="data-row-modern"><span>Heures fonct.:</span><span className="data-value-modern">0h</span></div>
              </div>
              <div className="station-actions-modern">
                <button className="btn-modern btn-success-modern" disabled>Démarrer</button>
                <button className="btn-modern btn-danger-modern" disabled>Arrêter</button>
                <button className="btn-modern btn-warning-modern" disabled>Maintenance</button>
                <button className="btn-modern btn-primary-modern" onClick={() => setSelectedStation(station)}>Détails SCADA</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card-modern">
        <div className="card-header-modern">
          <h2 className="card-title-modern">Vue d'ensemble des stations</h2>
        </div>
        <div className="card-body-modern">
          <table className="table-modern">
            <thead>
              <tr>
                <th>Station</th>
                <th>Localisation</th>
                <th>Système SCADA</th>
                <th>Automate</th>
                <th>Protocole</th>
                <th>Capacité</th>
                <th>Rendement</th>
                <th>État</th>
                <th>Zones</th>
                <th>Capteurs</th>
              </tr>
            </thead>
            <tbody>
              {stations.map(station => (
                <tr key={station.id}>
                  <td className="table-cell-bold">{station.name}</td>
                  <td>---</td>
                  <td><div className="scada-cell-modern"><strong>---</strong><br /><small>---</small></div></td>
                  <td>---</td>
                  <td>---</td>
                  <td>0 L/min</td>
                  <td><span style={{ color: getEfficiencyColor() }}>0%</span></td>
                  <td><span className={`status-badge-modern ${getStatusClass(station.status)}`}>{translateStatus(station.status)}</span></td>
                  <td>0</td>
                  <td>0</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedStation && (
        <div className="modal-overlay-modern" onClick={() => setSelectedStation(null)}>
          <div className="modal-content-modern" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-modern">
              <h3>🖥️ Détails SCADA - {selectedStation.name}</h3>
              <button className="modal-close-modern" onClick={() => setSelectedStation(null)}>×</button>
            </div>
            <div className="modal-body-modern">
              <div className="scada-details-grid-modern">
                <div className="scada-info-section-modern">
                  <h4>Informations système</h4>
                  <div className="info-grid-modern">
                    <div><strong>ID Système:</strong> ---</div>
                    <div><strong>Type d'automate:</strong> ---</div>
                    <div><strong>Protocole:</strong> ---</div>
                    <div><strong>Adresse réseau:</strong> ---</div>
                    <div><strong>Installation:</strong> ---</div>
                    <div><strong>Dernière maintenance:</strong> ---</div>
                  </div>
                </div>
                <div className="scada-points-section-modern">
                  <h4>Points de contrôle temps réel</h4>
                  <div className="control-points-modern">
                    <div className="control-point-modern">
                      <div className="point-tag-modern">---</div>
                      <div className="point-description-modern">---</div>
                      <div className="point-value-modern">0</div>
                      <div className="point-address-modern">---</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stations; 