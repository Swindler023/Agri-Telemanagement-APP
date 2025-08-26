import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Stations from './components/Stations';
import Sensors from './components/Sensors';
import Irrigation from './components/Irrigation';
import Navbar from './components/Navbar';
import LoadingSpinner from './components/LoadingSpinner';

import io from 'socket.io-client';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      axios.get('/api/auth/verify')
        .then(response => {
          setUser(response.data.user);
          initializeSocket();
        })
        .catch(() => {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const initializeSocket = () => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    return () => {
      newSocket.close();
    };
  };

  const handleLogin = (userData, token) => {
    localStorage.setItem('token', token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
    initializeSocket();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    if (socket) {
      socket.close();
      setSocket(null);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Router>
      <div className="App">
        {user ? (
          <>
            <Navbar user={user} onLogout={handleLogout} />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Dashboard socket={socket} />} />
                <Route path="/dashboard" element={<Dashboard socket={socket} />} />
                <Route path="/stations" element={<Stations socket={socket} />} />
                <Route path="/sensors" element={<Sensors socket={socket} />} />
                <Route path="/irrigation" element={<Irrigation socket={socket} />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
          </>
        ) : (
          <Routes>
            <Route path="/login" element={<Login onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        )}
      </div>
    </Router>
  );
}

export default App; 