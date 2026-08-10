/**
 * Session Management Routes (for Course Reps)
 */

import { Router } from 'express';
import * as core from '../core.js';

const router = Router();

// Get active session
router.get('/:school/:department/:level/:attType', (req, res) => {
  try {
    const { school, department, level, attType } = req.params;
    const { session, exists } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!exists || !session) {
      return res.json({ success: true, session: null });
    }
    
    // Calculate remaining time
    const remaining = core.attRemainingMinutes(session);
    const elapsed = core.attElapsedMinutes(session);
    const expired = core.isAttExpired(session);
    
    res.json({
      success: true,
      session: {
        ...session,
        remaining_minutes: remaining,
        elapsed_minutes: elapsed,
        expired,
      },
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Failed to fetch session.' });
  }
});

// Start new session
router.post('/start', (req, res) => {
  try {
    const { school, department, level, courseCode, repUsername, attType } = req.body;
    
    if (!school || !department || !level || !courseCode || !repUsername) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    
    // Check school time
    const timeCheck = core.isSchoolTime();
    if (!timeCheck.allowed) {
      return res.status(403).json({ error: timeCheck.message });
    }
    
    // Check active semester
    const semester = core.loadActiveSemester();
    if (!semester || !semester.active) {
      return res.status(403).json({ error: 'No active semester. Contact ICT admin.' });
    }
    
    const session = core.startSession(
      school,
      department,
      level,
      courseCode,
      repUsername,
      attType || 'LECTURE'
    );
    
    res.json({ success: true, session });
  } catch (error) {
    console.error('Start session error:', error);
    res.status(500).json({ error: 'Failed to start session.' });
  }
});

// End session
router.delete('/:school/:department/:level/:attType', (req, res) => {
  try {
    const { school, department, level, attType } = req.params;
    
    // Load session first to get data for history
    const { session } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!session) {
      return res.status(404).json({ error: 'No active session found.' });
    }
    
    // Append to history before deleting
    core.appendSessionHistory(session);
    
    // Delete the session
    const success = core.deleteSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (success) {
      // Generate CSV and save to attendances folder
      const csvContent = core.sessionToCsv(session);
      const filename = core.buildCsvFilename(session);
      core.localStorage.writeCsv(`attendances/${filename}`, csvContent);
      
      res.json({
        success: true,
        message: 'Session ended successfully.',
        entriesCount: session.entries.length,
        csvFilename: filename,
      });
    } else {
      res.status(500).json({ error: 'Failed to end session.' });
    }
  } catch (error) {
    console.error('End session error:', error);
    res.status(500).json({ error: 'Failed to end session.' });
  }
});

// Add entry to session
router.post('/:school/:department/:level/:attType/entries', (req, res) => {
  try {
    const { school, department, level, attType } = req.params;
    const { surname, otherNames, matric, deviceId } = req.body;
    
    if (!surname || !otherNames || !matric) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    
    // Validate matric
    const matricValidation = core.validateMatric(matric);
    if (!matricValidation.valid) {
      return res.status(400).json({ error: matricValidation.message });
    }
    
    // Load session
    const { session, exists } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!exists || !session) {
      return res.status(404).json({ error: 'Session not found or expired.' });
    }
    
    // Check device
    const deviceCheck = core.checkAndRegisterDevice(
      school,
      department,
      level,
      session.course_code,
      deviceId,
      matric,
      attType
    );
    
    if (!deviceCheck.allowed) {
      return res.status(403).json({ error: deviceCheck.message });
    }
    
    // Add entry
    const result = core.addEntry(
      session,
      surname,
      otherNames,
      matric,
      school,
      department,
      level
    );
    
    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }
    
    // Save updated session
    core.saveSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      session,
      attType
    );
    
    res.json({
      success: true,
      message: result.message,
      late: result.late,
      concurrent: result.concurrent,
    });
  } catch (error) {
    console.error('Add entry error:', error);
    res.status(500).json({ error: 'Failed to add entry.' });
  }
});

// Update entry
router.put('/:school/:department/:level/:attType/entries/:sn', (req, res) => {
  try {
    const { school, department, level, attType, sn } = req.params;
    const { surname, otherNames, matric } = req.body;
    
    const { session, exists } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!exists || !session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    
    const result = core.editEntry(
      session,
      parseInt(sn),
      surname,
      otherNames,
      matric
    );
    
    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }
    
    core.saveSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      session,
      attType
    );
    
    res.json(result);
  } catch (error) {
    console.error('Update entry error:', error);
    res.status(500).json({ error: 'Failed to update entry.' });
  }
});

// Delete entry
router.delete('/:school/:department/:level/:attType/entries/:sn', (req, res) => {
  try {
    const { school, department, level, attType, sn } = req.params;
    
    const { session, exists } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!exists || !session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    
    const result = core.deleteEntry(session, parseInt(sn));
    
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }
    
    core.saveSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      session,
      attType
    );
    
    res.json(result);
  } catch (error) {
    console.error('Delete entry error:', error);
    res.status(500).json({ error: 'Failed to delete entry.' });
  }
});

// Refresh token (called periodically by frontend)
router.post('/:school/:department/:level/:attType/refresh-token', (req, res) => {
  try {
    const { school, department, level, attType } = req.params;
    const settings = core.loadSettings();
    const tokenLifetime = settings.TOKEN_LIFETIME || 7;
    
    const { session, exists } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!exists || !session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    
    const { session: refreshedSession, refreshed } = core.refreshToken(session, tokenLifetime);
    
    if (refreshed) {
      core.saveSession(
        decodeURIComponent(school),
        decodeURIComponent(department),
        level,
        refreshedSession,
        attType
      );
    }
    
    res.json({
      success: true,
      token: refreshedSession.token,
      refreshed,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ error: 'Failed to refresh token.' });
  }
});

// Get session history for a rep
router.get('/history/:username', (req, res) => {
  try {
    const { username } = req.params;
    const path = `history/${username}.json`;
    const { data } = core.localStorage.readJson(path);
    
    res.json({
      success: true,
      history: Array.isArray(data) ? data : [],
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.json({ success: true, history: [] });
  }
});

export default router;
