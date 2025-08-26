import React from 'react';

const LoadingSpinner = ({ message = "Chargement en cours...", size = "large" }) => {
  return (
    <div className="loading-spinner">
      <div className={`spinner ${size}`}>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-center">
          <span className="spinner-icon">🌱</span>
        </div>
      </div>
      <div className="loading-message">
        <h3 className="loading-title">{message}</h3>
        <div className="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner; 