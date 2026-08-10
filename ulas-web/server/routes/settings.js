/**
 * Settings Routes (for ICT Admin)
 */

import { Router } from 'express';
import * as core from '../core.js';

const router = Router();

// Get current settings
router.get('/', (req, res) => {
  try {
    const settings = core.loadSettings();
    const semester = core.loadActiveSemester();
    
    res.json({
      success: true,
      settings,
      semester,
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: 'Failed to fetch settings.' });
  }
});

// Update settings
router.put('/', (req, res) => {
  try {
    const newSettings = req.body;
    
    // Merge with existing settings
    const currentSettings = core.loadSettings();
    const updatedSettings = { ...currentSettings, ...newSettings };
    
    const success = core.saveSettings(updatedSettings);
    
    if (success) {
      res.json({ success: true, message: 'Settings updated successfully.' });
    } else {
      res.status(500).json({ error: 'Failed to save settings.' });
    }
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update settings.' });
  }
});

// Update semester
router.put('/semester', (req, res) => {
  try {
    const semester = req.body;
    
    const success = core.saveActiveSemester(semester);
    
    if (success) {
      res.json({ success: true, message: 'Semester updated successfully.' });
    } else {
      res.status(500).json({ error: 'Failed to save semester.' });
    }
  } catch (error) {
    console.error('Update semester error:', error);
    res.status(500).json({ error: 'Failed to update semester.' });
  }
});

// Get department abbreviations
router.get('/abbreviations', (req, res) => {
  try {
    const settings = core.loadSettings();
    res.json({
      success: true,
      abbreviations: settings.dept_abbreviations || {},
    });
  } catch (error) {
    console.error('Get abbreviations error:', error);
    res.status(500).json({ error: 'Failed to fetch abbreviations.' });
  }
});

// Update department abbreviation
router.put('/abbreviations/:department', (req, res) => {
  try {
    const { department } = req.params;
    const { abbreviation } = req.body;
    
    const settings = core.loadSettings();
    settings.dept_abbreviations = settings.dept_abbreviations || {};
    settings.dept_abbreviations[decodeURIComponent(department)] = abbreviation.toUpperCase();
    
    const success = core.saveSettings(settings);
    
    if (success) {
      res.json({ success: true, message: 'Abbreviation updated successfully.' });
    } else {
      res.status(500).json({ error: 'Failed to save abbreviation.' });
    }
  } catch (error) {
    console.error('Update abbreviation error:', error);
    res.status(500).json({ error: 'Failed to update abbreviation.' });
  }
});

export default router;
