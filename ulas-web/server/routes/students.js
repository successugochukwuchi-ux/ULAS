/**
 * Student Routes (for attendance signing)
 */

import { Router } from 'express';
import * as core from '../core.js';

const router = Router();

// Get schools/departments/levels structure
router.get('/structure', (req, res) => {
  try {
    const structure = {
      schools: [
        'School of Agriculture and Agricultural Technology (SAAT)',
        'School of Basic Medical Science (SBMS)',
        'School of Biological Science (SOBS)',
        'School of Engineering and Engineering Technology (SEET)',
        'School of Electrical Systems and Engineering Technology (SESET)',
        'School of Environmental Science (SOES)',
        'School of Health Technology (SOHT)',
        'School of Information and Communication Technology (SICT)',
        'School of Logistics and Innovation Technology (SLIT)',
        'School of Physical Science (SOPS)',
      ],
      departments: {
        'School of Agriculture and Agricultural Technology (SAAT)': [
          'Agribusiness', 'Agricultural Economics', 'Agricultural Extension',
          'Animal Science and Technology', 'Crop Science and Technology',
          'Fisheries and Aquaculture Technology', 'Forestry and Wildlife Technology',
          'Soil Science and Technology',
        ],
        'School of Basic Medical Science (SBMS)': [
          'Human Anatomy', 'Human Physiology',
        ],
        'School of Biological Science (SOBS)': [
          'Biochemistry', 'Biology', 'Biotechnology',
          'Microbiology', 'Forensic Science',
        ],
        'School of Engineering and Engineering Technology (SEET)': [
          'Agricultural and Bioresources Engineering', 'Biomedical Engineering',
          'Chemical Engineering', 'Civil Engineering', 'Food Science and Technology',
          'Material and Metallurgical Engineering', 'Mechanical Engineering',
          'Petroleum Engineering', 'Polymer and Textile Engineering',
        ],
        'School of Electrical Systems and Engineering Technology (SESET)': [
          'Computer Engineering', 'Electrical (Power Systems) Engineering',
          'Electronics Engineering', 'Mechatronics Engineering',
          'Telecommunications Engineering', 'Electrical and Electronic Engineering',
        ],
        'School of Environmental Science (SOES)': [
          'Architecture', 'Building Technology', 'Environmental Management',
          'Quantity Surveying', 'Surveying and Geoinformatics',
          'Urban and Regional Planning', 'Environmental Management and Evaluation',
        ],
        'School of Health Technology (SOHT)': [
          'Dental Technology', 'Environmental Health Science',
          'Optometry', 'Prosthetics and Orthotics', 'Public Health Technology',
        ],
        'School of Information and Communication Technology (SICT)': [
          'Computer Science', 'Cyber Security',
          'Information Technology', 'Software Engineering',
        ],
        'School of Logistics and Innovation Technology (SLIT)': [
          'Entrepreneurship and Innovation', 'Logistics and Transport Technology',
          'Maritime Technology and Logistics', 'Supply Chain Management',
          'Project Management Technology',
        ],
        'School of Physical Science (SOPS)': [
          'Chemistry', 'Geology', 'Mathematics',
          'Physics', 'Science Laboratory Technology', 'Statistics',
        ],
      },
      levels: {
        // Most depts have 4 levels, some have 5
        default: ['100', '200', '300', '400'],
        '5-level': ['100', '200', '300', '400', '500'],
      },
    };
    
    res.json({ success: true, structure });
  } catch (error) {
    console.error('Get structure error:', error);
    res.status(500).json({ error: 'Failed to fetch structure.' });
  }
});

// Check for active sessions for a level
router.get('/sessions/:school/:department/:level', (req, res) => {
  try {
    const { school, department, level } = req.params;
    
    const lectureResult = core.loadSession(decodeURIComponent(school), decodeURIComponent(department), level, 'LECTURE');
    const practicalResult = core.loadSession(decodeURIComponent(school), decodeURIComponent(department), level, 'PRACTICAL');
    
    const activeSessions = [];
    
    if (lectureResult.exists && lectureResult.session && !core.isAttExpired(lectureResult.session)) {
      activeSessions.push({
        type: 'LECTURE',
        courseCode: lectureResult.session.course_code,
        token: lectureResult.session.token,
        remainingMinutes: core.attRemainingMinutes(lectureResult.session),
      });
    }
    
    if (practicalResult.exists && practicalResult.session && !core.isAttExpired(practicalResult.session)) {
      activeSessions.push({
        type: 'PRACTICAL',
        courseCode: practicalResult.session.course_code,
        token: practicalResult.session.token,
        remainingMinutes: core.attRemainingMinutes(practicalResult.session),
      });
    }
    
    res.json({
      success: true,
      activeSessions,
    });
  } catch (error) {
    console.error('Check sessions error:', error);
    res.status(500).json({ error: 'Failed to check sessions.' });
  }
});

// Verify attendance code
router.post('/verify-code', (req, res) => {
  try {
    const { school, department, level, code, attType } = req.body;
    
    if (!school || !department || !level || !code || !attType) {
      return res.status(400).json({ error: 'Missing required fields.' });
    }
    
    const { session, exists } = core.loadSession(
      decodeURIComponent(school),
      decodeURIComponent(department),
      level,
      attType
    );
    
    if (!exists || !session) {
      return res.status(404).json({ error: 'No active attendance session found.' });
    }
    
    if (core.isAttExpired(session)) {
      return res.status(400).json({ error: 'This attendance session has expired.' });
    }
    
    const settings = core.loadSettings();
    const tokenLifetime = settings.TOKEN_LIFETIME || 7;
    
    const valid = core.validateToken(session, code, tokenLifetime);
    
    if (!valid) {
      return res.status(400).json({ error: 'Invalid or expired code. Ask your rep for the current code.' });
    }
    
    res.json({
      success: true,
      session: {
        courseCode: session.course_code,
        department: session.department,
        level: session.level,
        attType: session.att_type,
      },
    });
  } catch (error) {
    console.error('Verify code error:', error);
    res.status(500).json({ error: 'Failed to verify code.' });
  }
});

// Sign attendance
router.post('/sign', (req, res) => {
  try {
    const { school, department, level, attType, surname, otherNames, matric, deviceId } = req.body;
    
    if (!surname || !otherNames || !matric || !attType) {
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
      return res.status(404).json({ error: 'Attendance session not found or expired.' });
    }
    
    // Check device
    const deviceCheck = core.checkAndRegisterDevice(
      school,
      department,
      level,
      session.course_code,
      deviceId || null,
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
    console.error('Sign attendance error:', error);
    res.status(500).json({ error: 'Failed to sign attendance.' });
  }
});

export default router;
