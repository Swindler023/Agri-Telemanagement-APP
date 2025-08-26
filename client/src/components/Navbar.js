import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = ({ user, onLogout }) => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path) => {
    return location.pathname === path || (path === '/dashboard' && location.pathname === '/');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">🌱</span>
        <span className="brand-text">Télégestion SP</span>
      </div>

      <ul className="navbar-nav desktop-nav">
        <li>
          <Link 
            to="/dashboard" 
            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
          >
            <span className="nav-icon">📊</span>
            <span>Tableau de bord</span>
          </Link>
        </li>
        <li>
          <Link 
            to="/stations" 
            className={`nav-link ${isActive('/stations') ? 'active' : ''}`}
          >
            <span className="nav-icon">🏭</span>
            <span>Stations</span>
          </Link>
        </li>
        <li>
          <Link 
            to="/sensors" 
            className={`nav-link ${isActive('/sensors') ? 'active' : ''}`}
          >
            <span className="nav-icon">📡</span>
            <span>Capteurs</span>
          </Link>
        </li>
        <li>
          <Link 
            to="/irrigation" 
            className={`nav-link ${isActive('/irrigation') ? 'active' : ''}`}
          >
            <span className="nav-icon">💧</span>
            <span>Irrigation</span>
          </Link>
        </li>
      </ul>

      <button 
        className="mobile-menu-btn"
        onClick={toggleMobileMenu}
        aria-label="Toggle mobile menu"
      >
        <span className={`burger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
        <span className={`burger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
        <span className={`burger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
      </button>

      <div className="navbar-user">
        <div className="user-info">
          <div className="user-avatar">
            {(user.full_name || user.username).charAt(0).toUpperCase()}
          </div>
          <div className="user-details">
            <div className="user-name">{user.full_name || user.username}</div>
            <div className="user-role">{user.role}</div>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="btn btn-secondary logout-btn"
        >
          <span className="logout-icon">🚪</span>
          <span className="logout-text">Déconnexion</span>
        </button>
      </div>

      <div className={`mobile-nav ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-content">
          <Link 
            to="/dashboard" 
            className={`mobile-nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="nav-icon">📊</span>
            <span>Tableau de bord</span>
          </Link>
          <Link 
            to="/stations" 
            className={`mobile-nav-link ${isActive('/stations') ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="nav-icon">🏭</span>
            <span>Stations</span>
          </Link>
          <Link 
            to="/sensors" 
            className={`mobile-nav-link ${isActive('/sensors') ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="nav-icon">📡</span>
            <span>Capteurs</span>
          </Link>
          <Link 
            to="/irrigation" 
            className={`mobile-nav-link ${isActive('/irrigation') ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <span className="nav-icon">💧</span>
            <span>Irrigation</span>
          </Link>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div 
          className="mobile-nav-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </nav>
  );
};

export default Navbar; 