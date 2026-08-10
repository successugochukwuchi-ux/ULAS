/**
 * Authentication Routes
 */

import { Router } from 'express';
import * as core from '../core.js';

const router = Router();

// Login endpoint
router.post('/login', (req, res) => {
  try {
    const { username, password, role } = req.body;
    
    if (!username || !password || !role) {
      return res.status(400).json({ error: 'Username, password, and role are required.' });
    }
    
    // Check for ICT master login (from environment)
    if (role === 'ict') {
      const ictUser = process.env.ICT_USERNAME || 'ict';
      const ictPass = process.env.ICT_PASSWORD || 'futo-ict-admin';
      
      if (username === ictUser && password === ictPass) {
        return res.json({
          success: true,
          user: {
            username: 'ict',
            role: 'ict',
            school: 'All',
            department: 'All',
          },
        });
      }
      return res.status(401).json({ error: 'Invalid ICT credentials.' });
    }
    
    // Authenticate advisor or rep
    const user = core.authenticateUser(username, password, role);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    
    res.json({
      success: true,
      user: {
        username: user.username,
        role: user.role,
        school: user.school,
        department: user.department,
        level: user.level,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Authentication failed.' });
  }
});

// Change password
router.post('/change-password', (req, res) => {
  try {
    const { username, currentPassword, newPassword, role } = req.body;
    
    if (!username || !currentPassword || !newPassword) {
      return res.status(400).json({ error: 'All fields are required.' });
    }
    
    const user = core.authenticateUser(username, currentPassword, role);
    if (!user) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    
    const success = core.updatePassword(username, newPassword);
    if (success) {
      res.json({ success: true, message: 'Password updated successfully.' });
    } else {
      res.status(500).json({ error: 'Failed to update password.' });
    }
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password.' });
  }
});

export default router;
