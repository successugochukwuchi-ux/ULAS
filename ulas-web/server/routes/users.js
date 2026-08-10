/**
 * User Management Routes
 */

import { Router } from 'express';
import * as core from '../core.js';

const router = Router();

// Get all users (ICT only)
router.get('/', (req, res) => {
  try {
    const users = core.loadUsers();
    res.json({ success: true, users: Object.values(users) });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// Create user
router.post('/', (req, res) => {
  try {
    const { username, password, role, school, department, level, createdBy } = req.body;
    
    if (!username || !password || !role || !school || !department) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    
    // Level is required for reps
    if (role === 'rep' && !level) {
      return res.status(400).json({ error: 'Level is required for course reps.' });
    }
    
    const result = core.createUser(username, password, role, school, department, level, createdBy);
    
    if (result.success) {
      res.status(201).json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Failed to create user.' });
  }
});

// Delete user
router.delete('/:username', (req, res) => {
  try {
    const { username } = req.params;
    const success = core.deleteUser(username);
    
    if (success) {
      res.json({ success: true, message: 'User deleted successfully.' });
    } else {
      res.status(404).json({ error: 'User not found.' });
    }
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// Get reps for department
router.get('/reps/:school/:department', (req, res) => {
  try {
    const { school, department } = req.params;
    const reps = core.getRepsForDept(decodeURIComponent(school), decodeURIComponent(department));
    res.json({ success: true, reps });
  } catch (error) {
    console.error('Get reps error:', error);
    res.status(500).json({ error: 'Failed to fetch reps.' });
  }
});

// Get advisors for department
router.get('/advisors/:school/:department', (req, res) => {
  try {
    const { school, department } = req.params;
    const advisors = core.getAdvisorsForDept(decodeURIComponent(school), decodeURIComponent(department));
    res.json({ success: true, advisors });
  } catch (error) {
    console.error('Get advisors error:', error);
    res.status(500).json({ error: 'Failed to fetch advisors.' });
  }
});

export default router;
