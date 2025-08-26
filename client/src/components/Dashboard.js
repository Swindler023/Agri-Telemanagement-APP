import React, { useState, useEffect } from 'react';
import LoadingSpinner from './LoadingSpinner';

const Dashboard = ({ socket }) => {
  const [loading] = useState(false);
  const [stats] = useState({
    stations: 0,
    activeStations: 0,
    sensors: 0,
    zones: 0
  });
  const [recentData] = useState([]);
  const [systemHealth] = useState(0);
  const [weatherData] = useState({
    temperature: 0,
    humidity: 0,
    windSpeed: 0
  });

  const getStatusColor = (value, max) => {
    return 'var(--danger-color)';
  };

  const getSensorTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'soil_moisture': return '💧';
      case 'temperature': return '🌡️';
      case 'humidity': return '💨';
      case 'ph': return '⚗️';
      case 'water_level': return '📊';
      default: return '📡';
    }
  };

  const getDataQualityColor = (quality) => {
    return 'var(--gray-400)';
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="modern-dashboard">
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Agricultural Dashboard
            <span className="hero-subtitle">Real-time monitoring of your operation</span>
          </h1>
          <div className="hero-stats">
            <div className="hero-stat">
              <span className="hero-stat-value">{stats.activeStations}</span>
              <span className="hero-stat-label">Active Stations</span>
            </div>
            <div className="hero-stat">
              <span className="hero-stat-value">{systemHealth.toFixed(0)}%</span>
              <span className="hero-stat-label">System Health</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="system-health-circle">
            <svg className="health-circle" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="var(--gray-200)"
                strokeWidth="6"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={getStatusColor(systemHealth, 100)}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${(systemHealth / 100) * 283} 283`}
                transform="rotate(-90 50 50)"
                className="health-progress"
              />
            </svg>
            <div className="health-percentage">{systemHealth.toFixed(0)}%</div>
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card-modern stations">
          <div className="stat-icon">🏭</div>
          <div className="stat-content">
            <div className="stat-number">{stats.activeStations}/{stats.stations}</div>
            <div className="stat-title">Stations</div>
            <div className="stat-progress">
              <div 
                className="stat-progress-bar"
                style={{ 
                  width: `0%`,
                  backgroundColor: getStatusColor(stats.activeStations, stats.stations)
                }}
              ></div>
            </div>
          </div>
        </div>

        <div className="stat-card-modern sensors">
          <div className="stat-icon">📡</div>
          <div className="stat-content">
            <div className="stat-number">{stats.sensors}</div>
            <div className="stat-title">Sensors</div>
            <div className="stat-badge inactive">None Active</div>
          </div>
        </div>

        <div className="stat-card-modern zones">
          <div className="stat-icon">🌾</div>
          <div className="stat-content">
            <div className="stat-number">{stats.zones}</div>
            <div className="stat-title">Irrigation Zones</div>
            <div className="stat-trend neutral">0% this month</div>
          </div>
        </div>

        <div className="stat-card-modern readings">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-number">{recentData.length}</div>
            <div className="stat-title">Lectures Temps Réel</div>
            <div className="stat-pulse">
              <span className="pulse-dot"></span>
              En direct
            </div>
          </div>
        </div>
      </div>

      <div className="environment-section">
        <div className="weather-card">
          <h3 className="section-title">🌤️ Conditions Météorologiques</h3>
          <div className="weather-grid">
            <div className="weather-item">
              <div className="weather-icon">🌡️</div>
              <div className="weather-value">{weatherData.temperature.toFixed(1)}°C</div>
              <div className="weather-label">Température</div>
            </div>
            <div className="weather-item">
              <div className="weather-icon">💧</div>
              <div className="weather-value">{weatherData.humidity.toFixed(0)}%</div>
              <div className="weather-label">Humidité</div>
            </div>
            <div className="weather-item">
              <div className="weather-icon">💨</div>
              <div className="weather-value">{weatherData.windSpeed.toFixed(1)} km/h</div>
              <div className="weather-label">Vent</div>
            </div>
          </div>
        </div>

        <div className="quick-actions-card">
          <h3 className="section-title">⚡ Actions Rapides</h3>
          <div className="quick-actions">
            <button className="quick-action-btn irrigation" disabled>
              <span className="action-icon">💧</span>
              <span className="action-text">Démarrer Irrigation</span>
            </button>
            <button className="quick-action-btn monitoring" disabled>
              <span className="action-icon">📊</span>
              <span className="action-text">Voir Graphiques</span>
            </button>
            <button className="quick-action-btn alerts" disabled>
              <span className="action-icon">🔔</span>
              <span className="action-text">Configurer Alertes</span>
            </button>
          </div>
        </div>
      </div>

      <div className="realtime-section">
        <div className="section-header">
          <h2 className="section-title">📈 Données en Temps Réel</h2>
          <div className="live-indicator">
            <span className="live-dot"></span>
            En Direct
          </div>
        </div>

        <div className="no-data-state">
          <div className="no-data-icon">📡</div>
          <div className="no-data-title">Aucune donnée disponible</div>
          <div className="no-data-subtitle">Les capteurs n'ont pas encore transmis de données</div>
        </div>
      </div>

      <div className="activity-section">
        <h3 className="section-title">🕒 Activité Récente</h3>
        <div className="activity-list">
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 