const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const database = require('../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_here';

router.post('/register', async (req, res) => {
  const db = database.getDatabase();
  const { username, email, password, full_name, role = 'operator' } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Username, email, and password are required' });
  }
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const query = `
      INSERT INTO users (username, email, password_hash, full_name, role)
      VALUES (?, ?, ?, ?, ?)
    `;
    
    db.run(query, [username, email, hashedPassword, full_name, role], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          res.status(400).json({ error: 'Username or email already exists' });
        } else {
          console.error('Error creating user:', err);
          res.status(500).json({ error: 'Internal server error' });
        }
      } else {
        res.status(201).json({ 
          id: this.lastID,
          message: 'User created successfully'
        });
      }
    });
  } catch (error) {
    console.error('Error hashing password:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', (req, res) => {
  const db = database.getDatabase();
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  
  const query = 'SELECT * FROM users WHERE username = ? OR email = ?';
  
  db.get(query, [username, username], async (err, user) => {
    if (err) {
      console.error('Error finding user:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
    } else {
      try {
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        
        if (!isValidPassword) {
          res.status(401).json({ error: 'Invalid credentials' });
        } else {
          const updateQuery = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?';
          db.run(updateQuery, [user.id]);
          
          const token = jwt.sign(
            { 
              id: user.id, 
              username: user.username, 
              role: user.role 
            },
            JWT_SECRET,
            { expiresIn: '24h' }
          );
          
          res.json({
            token,
            user: {
              id: user.id,
              username: user.username,
              email: user.email,
              full_name: user.full_name,
              role: user.role,
              last_login: user.last_login
            }
          });
        }
      } catch (error) {
        console.error('Error comparing password:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  });
});

const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

router.get('/profile', verifyToken, (req, res) => {
  const db = database.getDatabase();
  const userId = req.user.id;
  
  const query = 'SELECT id, username, email, full_name, role, created_at, last_login FROM users WHERE id = ?';
  
  db.get(query, [userId], (err, user) => {
    if (err) {
      console.error('Error fetching user profile:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (!user) {
      res.status(404).json({ error: 'User not found' });
    } else {
      res.json(user);
    }
  });
});

router.get('/users', verifyToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin role required.' });
  }
  
  const db = database.getDatabase();
  
  const query = 'SELECT id, username, email, full_name, role, created_at, last_login FROM users ORDER BY created_at DESC';
  
  db.all(query, [], (err, users) => {
    if (err) {
      console.error('Error fetching users:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else {
      res.json(users);
    }
  });
});

router.get('/verify', verifyToken, (req, res) => {
  res.json({ 
    valid: true, 
    user: {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role
    }
  });
});

router.post('/create-admin', (req, res) => {
  const db = database.getDatabase();
  
  const checkQuery = 'SELECT COUNT(*) as count FROM users WHERE role = "admin"';
  
  db.get(checkQuery, [], async (err, result) => {
    if (err) {
      console.error('Error checking admin users:', err);
      res.status(500).json({ error: 'Internal server error' });
    } else if (result.count > 0) {
      res.status(400).json({ error: 'Admin user already exists' });
    } else {
      try {
        const defaultPassword = 'admin123';
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        
        const query = `
          INSERT INTO users (username, email, password_hash, full_name, role)
          VALUES (?, ?, ?, ?, ?)
        `;
        
        db.run(query, ['admin', 'admin@farm.com', hashedPassword, 'System Administrator', 'admin'], function(err) {
          if (err) {
            console.error('Error creating admin user:', err);
            res.status(500).json({ error: 'Internal server error' });
          } else {
            res.status(201).json({ 
              message: 'Default admin user created successfully',
              username: 'admin',
              password: 'admin123',
              note: 'Please change the password after first login'
            });
          }
        });
      } catch (error) {
        console.error('Error hashing password:', error);
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  });
});

module.exports = router; 