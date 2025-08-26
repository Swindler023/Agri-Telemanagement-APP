import React, { useState } from 'react';
import axios from 'axios';
import LoadingSpinner from './LoadingSpinner';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', formData);
      const { user, token } = response.data;
      onLogin(user, token);
    } catch (error) {
      setError(error.response?.data?.error || 'Échec de la connexion');
    } finally {
      setLoading(false);
    }
  };

  const createDefaultAdmin = async () => {
    try {
      const response = await axios.post('/api/auth/create-admin');
      alert(response.data.message + '\n\nNom d\'utilisateur : admin\nMot de passe : admin123');
    } catch (error) {
      alert(error.response?.data?.error || 'Échec de la création de l\'utilisateur administrateur');
    }
  };

  if (loading) {
    return (
      <div className="login-container">
        <LoadingSpinner message="Connexion en cours..." size="medium" />
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-background-elements">
        <div className="floating-element element-1">🌱</div>
        <div className="floating-element element-2">💧</div>
        <div className="floating-element element-3">🌾</div>
        <div className="floating-element element-4">📊</div>
        <div className="floating-element element-5">🏭</div>
      </div>
      
      <form className="login-form fade-in" onSubmit={handleSubmit}>
        <div className="login-header">
          <div className="login-logo">
            <span className="logo-icon">🌱</span>
            <div className="logo-rings">
              <div className="ring ring-1"></div>
              <div className="ring ring-2"></div>
            </div>
          </div>
          <h1>Bienvenue</h1>
          <p className="login-subtitle">Télégestion SP - Surveillance Agricole</p>
        </div>

        {error && (
          <div className="alert alert-error slide-up">
            <span className="alert-icon">⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="username" className="form-label">
            <span className="label-icon">👤</span>
            Nom d'utilisateur ou Email
          </label>
          <div className="input-wrapper">
            <input
              type="text"
              id="username"
              name="username"
              className="form-input"
              value={formData.username}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Entrez votre nom d'utilisateur"
            />
            <div className="input-focus-ring"></div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="password" className="form-label">
            <span className="label-icon">🔒</span>
            Mot de passe
          </label>
          <div className="input-wrapper password-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              id="password"
              name="password"
              className="form-input"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={loading}
              placeholder="Entrez votre mot de passe"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? "👁️" : "👁️‍🗨️"}
            </button>
            <div className="input-focus-ring"></div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-full btn-lg"
          disabled={loading}
        >
          {loading ? (
            <>
              <LoadingSpinner size="small" />
              <span>Connexion...</span>
            </>
          ) : (
            <>
              <span className="btn-icon">🚀</span>
              <span>Se connecter</span>
            </>
          )}
        </button>

        <div className="login-divider">
          <span>ou</span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-full"
          onClick={createDefaultAdmin}
          disabled={loading}
        >
          <span className="btn-icon">👨‍💼</span>
          <span>Créer un administrateur</span>
        </button>

        <div className="login-demo-info">
          <div className="demo-header">
            <span className="demo-icon">ℹ️</span>
            <span>Compte de démonstration</span>
          </div>
          <div className="demo-credentials">
            <div className="credential-item">
              <span className="credential-label">Utilisateur:</span>
              <span className="credential-value">admin</span>
            </div>
            <div className="credential-item">
              <span className="credential-label">Mot de passe:</span>
              <span className="credential-value">admin123</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Login; 