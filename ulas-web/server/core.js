/**
 * Core Business Logic for ULAS Web
 * Mirrors the functionality of core.py from the Streamlit app
 */

import crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import localStorage from './storage/local.js';

// FUTO Timezone (WAT = UTC+1)
const FUTO_TZ_OFFSET = 1;

/**
 * Get current time in FUTO timezone
 */
export const futoNow = () => {
  const now = new Date();
  // Adjust to WAT (UTC+1)
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  return new Date(utc + (3600000 * FUTO_TZ_OFFSET));
};

/**
 * Get formatted datetime string
 */
export const futoNowStr = () => {
  const now = futoNow();
  return now.toISOString().slice(0, 19).replace('T', ' ');
};

/**
 * Get Unix timestamp
 */
export const futoTs = () => {
  return futoNow().getTime() / 1000;
};

// Password hashing
export const hashPassword = (pw) => {
  return crypto.createHash('sha256').update(pw).digest('hex');
};

export const verifyPassword = (pw, hashed) => {
  return hashPassword(pw) === hashed;
};

// Token generation
export const generateToken = () => {
  return Math.floor(Math.random() * 10000).toString().padStart(4, '0');
};

// Default settings
export const DEFAULT_SETTINGS = {
  TOKEN_LIFETIME: 7,
  dept_abbreviations: {},
  school_days: [1, 2, 3, 4, 5], // Mon-Fri
  school_start: "08:30",
  school_end: "18:30",
  lecture_lifetime: 60,
  lecture_action: "flag",
  practical_lifetime: 120,
  practical_action: "flag",
};

// Load settings
export const loadSettings = () => {
  const { data } = localStorage.readJson('settings/settings.json');
  const settings = data || { ...DEFAULT_SETTINGS };
  
  // Merge with defaults
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    if (!(key in settings)) {
      settings[key] = value;
    }
  }
  return settings;
};

// Save settings
export const saveSettings = (data) => {
  return localStorage.writeJson('settings/settings.json', data, 'Update settings');
};

// Users management
export const loadUsers = () => {
  const { data } = localStorage.readJson('users/users.json');
  return data || {};
};

export const saveUsers = (users) => {
  return localStorage.writeJson('users/users.json', users, 'Update users');
};

export const authenticateUser = (username, password, role) => {
  const users = loadUsers();
  const user = users[username];
  if (user && user.role === role && verifyPassword(password, user.password_hash)) {
    return user;
  }
  return null;
};

export const usernameExists = (username) => {
  const users = loadUsers();
  return username in users;
};

export const createUser = (username, password, role, school, department, level, createdBy) => {
  const users = loadUsers();
  if (username in users) {
    return { success: false, message: `Username '${username}' already exists.` };
  }
  
  users[username] = {
    username,
    password_hash: hashPassword(password),
    role,
    school,
    department,
    level,
    created_by: createdBy,
    created_at: futoNowStr(),
  };
  
  const ok = saveUsers(users);
  return ok 
    ? { success: true, message: 'User created successfully.' }
    : { success: false, message: 'Failed to save user.' };
};

export const updatePassword = (username, newPassword) => {
  const users = loadUsers();
  if (!(username in users)) {
    return false;
  }
  users[username].password_hash = hashPassword(newPassword);
  return saveUsers(users);
};

export const deleteUser = (username) => {
  const users = loadUsers();
  if (!(username in users)) {
    return false;
  }
  delete users[username];
  return saveUsers(users);
};

export const getRepsForDept = (school, department) => {
  const users = loadUsers();
  return Object.values(users).filter(u => 
    u.role === 'rep' && u.school === school && u.department === department
  );
};

export const getAdvisorsForDept = (school, department) => {
  const users = loadUsers();
  return Object.values(users).filter(u => 
    u.role === 'advisor' && u.school === school && u.department === department
  );
};

// Session path helper
const sessionPath = (school, department, level, attType = 'LECTURE') => {
  const safe = (s) => s.replace(/[/\(\)]/g, '_').replace(/\s+/g, '_');
  return `sessions/${safe(school)}__${safe(department)}__${level}_${attType}.json`;
};

// Device map path
const deviceMapPath = (school, department, level, courseCode, attType = 'LECTURE') => {
  const safe = (s) => s.replace(/[/\(\)]/g, '_').replace(/\s+/g, '_');
  return `devices/${safe(school)}__${safe(department)}__${level}__${courseCode}_${attType}.json`;
};

// History path
const historyPath = (username) => `history/${username}.json`;

// Load session
export const loadSession = (school, department, level, attType = 'LECTURE') => {
  const path = sessionPath(school, department, level, attType);
  const { data, exists } = localStorage.readJson(path);
  return { session: data || null, exists };
};

// Save session
export const saveSession = (school, department, level, session, attType = 'LECTURE') => {
  const path = sessionPath(school, department, level, attType);
  const sha = localStorage.getFileSha(path);
  localStorage.writeJson(path, session, `Session update: ${session.course_code}`);
  return localStorage.getFileSha(path);
};

// Delete session
export const deleteSession = (school, department, level, attType = 'LECTURE') => {
  const path = sessionPath(school, department, level, attType);
  return localStorage.deleteFile(path, `End session: ${department} L${level} ${attType}`);
};

// Start session
export const startSession = (school, department, level, courseCode, repUsername, attType = 'LECTURE') => {
  const settings = loadSettings();
  const key = attType.toLowerCase();
  const lifetime = settings[`${key}_lifetime`] || (key === 'lecture' ? 60 : 120);
  const action = settings[`${key}_action`] || 'flag';
  
  const session = {
    school,
    department,
    level,
    course_code: courseCode.toUpperCase().trim(),
    rep_username: repUsername,
    started_at: futoNow().toISOString(),
    att_type: attType,
    lifetime_minutes: lifetime,
    action: action,
    token: generateToken(),
    token_generated_at: futoTs(),
    entries: [],
    next_sn: 1,
  };
  
  saveSession(school, department, level, session, attType);
  return session;
};

// Refresh token
export const refreshToken = (session, lifetime) => {
  const age = futoTs() - session.token_generated_at;
  if (age >= lifetime) {
    session.token = generateToken();
    session.token_generated_at = futoTs();
    return { session, refreshed: true };
  }
  return { session, refreshed: false };
};

// Validate token
export const validateToken = (session, code, lifetime) => {
  const age = futoTs() - session.token_generated_at;
  if (age >= lifetime) {
    return false;
  }
  return session.token === code.trim();
};

// Entry validation helpers
const nameDup = (entries, surname, otherNames, excludeSn = null) => {
  return entries.some(e => {
    if (excludeSn && e.sn === excludeSn) return false;
    return e.surname.toLowerCase() === surname.trim().toLowerCase() &&
           e.other_names.toLowerCase() === otherNames.trim().toLowerCase();
  });
};

const matricDup = (entries, matric, excludeSn = null) => {
  return entries.some(e => {
    if (excludeSn && e.sn === excludeSn) return false;
    return e.matric === matric.trim();
  });
};

export const validateMatric = (matric) => {
  const m = matric.trim();
  if (!/^\d+$/.test(m)) {
    return { valid: false, message: 'Matric number must contain digits only.' };
  }
  if (m.length !== 11) {
    return { valid: false, message: `Matric number must be exactly 11 digits (you entered ${m.length}).` };
  }
  return { valid: true, message: '' };
};

// Add entry
export const addEntry = (session, surname, otherNames, matric, school = '', department = '', level = '') => {
  if (nameDup(session.entries, surname, otherNames)) {
    return { success: false, message: 'A student with this name is already in the attendance.', late: false, concurrent: false };
  }
  if (matricDup(session.entries, matric)) {
    return { success: false, message: 'This matric number is already in the attendance.', late: false, concurrent: false };
  }
  
  const late = isAttExpired(session);
  let concurrent = false;
  
  if (school && department && level) {
    concurrent = checkConcurrentSigning(school, department, level, matric, session.att_type);
  }
  
  const entry = {
    sn: session.next_sn,
    surname: surname.trim().toUpperCase(),
    other_names: otherNames.trim().replace(/\b\w/g, l => l.toUpperCase()),
    matric: matric.trim(),
    time: futoNowStr(),
    late,
    concurrent,
  };
  
  session.entries.push(entry);
  session.next_sn += 1;
  
  let message = 'Entry recorded.';
  if (late) {
    message = 'Entry recorded. ⏰ Marked as late.';
  }
  
  return { success: true, message, late, concurrent };
};

// Edit entry
export const editEntry = (session, sn, surname, otherNames, matric) => {
  if (nameDup(session.entries, surname, otherNames, sn)) {
    return { success: false, message: 'Another entry already has this name.' };
  }
  if (matricDup(session.entries, matric, sn)) {
    return { success: false, message: 'Another entry already has this matric number.' };
  }
  
  const entry = session.entries.find(e => e.sn === sn);
  if (!entry) {
    return { success: false, message: 'Entry not found.' };
  }
  
  entry.surname = surname.trim().toUpperCase();
  entry.other_names = otherNames.trim().replace(/\b\w/g, l => l.toUpperCase());
  entry.matric = matric.trim();
  
  return { success: true, message: 'Entry updated.' };
};

// Delete entry
export const deleteEntry = (session, sn) => {
  const index = session.entries.findIndex(e => e.sn === sn);
  if (index === -1) {
    return { success: false, message: 'Entry not found.' };
  }
  session.entries.splice(index, 1);
  return { success: true, message: 'Entry removed.' };
};

// Check and register device
export const checkAndRegisterDevice = (school, department, level, courseCode, deviceId, matric, attType = 'LECTURE') => {
  if (!deviceId) {
    return { allowed: true, message: '' };
  }
  
  const path = deviceMapPath(school, department, level, courseCode, attType);
  const { data } = localStorage.readJson(path);
  const dm = data || {};
  
  const existing = dm[deviceId];
  if (existing && existing !== matric.trim()) {
    return { allowed: false, message: 'This device has already been used to sign attendance for this class.' };
  }
  
  dm[deviceId] = matric.trim();
  localStorage.writeJson(path, dm, `Device map: ${courseCode}`);
  
  return { allowed: true, message: '' };
};

// Attendance lifetime helpers
export const attElapsedMinutes = (session) => {
  const started = new Date(session.started_at);
  const now = futoNow();
  return (now - started) / 60000; // Convert ms to minutes
};

export const attRemainingMinutes = (session) => {
  return (session.lifetime_minutes || 60) - attElapsedMinutes(session);
};

export const isAttExpired = (session) => {
  return attRemainingMinutes(session) <= 0;
};

// Concurrent signing detection
export const checkConcurrentSigning = (school, department, level, matric, signingType) => {
  const otherType = signingType === 'LECTURE' ? 'PRACTICAL' : 'LECTURE';
  const { session: otherSession } = loadSession(school, department, level, otherType);
  
  if (!otherSession) {
    return false;
  }
  
  // Check if matric is already in the other session
  const exists = otherSession.entries.some(e => e.matric === matric);
  if (!exists) {
    return false;
  }
  
  // Check if other session is still within its lifetime
  return !isAttExpired(otherSession);
};

// Append to session history
export const appendSessionHistory = (session) => {
  const path = historyPath(session.rep_username);
  const { data } = localStorage.readJson(path);
  const records = Array.isArray(data) ? data : [];
  
  const started = new Date(session.started_at);
  records.push({
    course_code: session.course_code,
    level: session.level,
    date: started.toISOString().slice(0, 10),
    started_at: session.started_at.slice(11, 16),
    entries: session.entries.length,
    pushed_at: futoNowStr().slice(0, 16).replace('T', ' '),
  });
  
  // Keep last 50 sessions
  const trimmed = records.slice(-50);
  localStorage.writeJson(path, trimmed, `Session history: ${session.course_code}`);
};

// Session to CSV
export const sessionToCsv = (session) => {
  const headers = ['S/N', 'Surname', 'Other Names', 'Matric Number', 'Time', 'Session Started', 'Status'];
  const rows = session.entries.map(e => {
    const flags = [];
    if (e.late) flags.push('⏰ Late');
    if (e.concurrent) flags.push('🔀 Concurrent');
    return [
      e.sn,
      e.surname,
      e.other_names,
      e.matric,
      e.time,
      new Date(session.started_at).toLocaleTimeString('en-GB', { hour12: false }),
      flags.length > 0 ? flags.join(', ') : '✓',
    ].map(f => `"${String(f).replace(/"/g, '""')}"`).join(',');
  });
  
  return [headers.join(','), ...rows].join('\n');
};

// Build CSV filename
export const buildCsvFilename = (session) => {
  const schoolAbbr = getSchoolAbbr(session.school);
  const deptAbbr = getDeptAbbreviation(session.department);
  const level = session.level;
  const started = new Date(session.started_at);
  const dateStr = started.toISOString().slice(0, 10);
  const course = session.course_code.replace(/\s+/g, '');
  const attType = session.att_type || 'LECTURE';
  
  // Simplified semester handling for local mode
  const semSession = '2024-2025';
  const semName = 'FirstSemester';
  
  return `${schoolAbbr}${deptAbbr}${level}_${semSession}+${semName}_${course}_${attType}_${dateStr}.csv`;
};

// School abbreviations
const SCHOOL_ABBR = {
  'School of Agriculture and Agricultural Technology (SAAT)': 'SAAT',
  'School of Basic Medical Science (SBMS)': 'SBMS',
  'School of Biological Science (SOBS)': 'SOBS',
  'School of Engineering and Engineering Technology (SEET)': 'SEET',
  'School of Electrical Systems and Engineering Technology (SESET)': 'SESET',
  'School of Environmental Science (SOES)': 'SOES',
  'School of Health Technology (SOHT)': 'SOHT',
  'School of Information and Communication Technology (SICT)': 'SICT',
  'School of Logistics and Innovation Technology (SLIT)': 'SLIT',
  'School of Physical Science (SOPS)': 'SOPS',
};

export const getSchoolAbbr = (school) => {
  return SCHOOL_ABBR[school] || school.slice(0, 4).toUpperCase();
};

export const getDeptAbbreviation = (department) => {
  const settings = loadSettings();
  const abbrevs = settings.dept_abbreviations || {};
  if (department in abbrevs && abbrevs[department].trim()) {
    return abbrevs[department].trim().toUpperCase();
  }
  // Fallback: first letter of each word, max 3 chars
  const words = department.replace(/[\(\)]/g, '').split(/\s+/);
  return words.map(w => w[0]).join('').slice(0, 3).toUpperCase();
};

// Check school time
export const isSchoolTime = () => {
  const settings = loadSettings();
  const now = futoNow();
  const dow = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  const schoolDays = settings.school_days || [1, 2, 3, 4, 5];
  
  // Convert JS day (0=Sun) to ISO day (1=Mon, 7=Sun)
  const isoDow = dow === 0 ? 7 : dow;
  
  const dayNames = { 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday', 7: 'Sunday' };
  const allowedDayNames = schoolDays.map(d => dayNames[d]).join(', ');
  
  if (!schoolDays.includes(isoDow)) {
    return {
      allowed: false,
      message: `Today is ${dayNames[isoDow]}. Attendance is only available on school days (${allowedDayNames}).`,
    };
  }
  
  const [startH, startM] = (settings.school_start || '08:30').split(':').map(Number);
  const [endH, endM] = (settings.school_end || '18:30').split(':').map(Number);
  
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const startTime = startH * 60 + startM;
  const endTime = endH * 60 + endM;
  
  if (currentTime < startTime) {
    return {
      allowed: false,
      message: `Attendance opens at ${settings.school_start} WAT. Current time is ${now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}.`,
    };
  }
  
  if (currentTime > endTime) {
    return {
      allowed: false,
      message: `Attendance closed at ${settings.school_end} WAT. Current time is ${now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}.`,
    };
  }
  
  return { allowed: true, message: '' };
};

// Load active semester (simplified for local mode)
export const loadActiveSemester = () => {
  const { data } = localStorage.readJson('settings/semester.json');
  return data || { name: 'First Semester', session: '2024/2025', active: true };
};

// Save active semester
export const saveActiveSemester = (semester) => {
  return localStorage.writeJson('settings/semester.json', semester, 'Update semester');
};

export default {
  futoNow,
  futoNowStr,
  futoTs,
  hashPassword,
  verifyPassword,
  generateToken,
  loadSettings,
  saveSettings,
  loadUsers,
  saveUsers,
  authenticateUser,
  usernameExists,
  createUser,
  updatePassword,
  deleteUser,
  getRepsForDept,
  getAdvisorsForDept,
  loadSession,
  saveSession,
  deleteSession,
  startSession,
  refreshToken,
  validateToken,
  validateMatric,
  addEntry,
  editEntry,
  deleteEntry,
  checkAndRegisterDevice,
  attElapsedMinutes,
  attRemainingMinutes,
  isAttExpired,
  checkConcurrentSigning,
  appendSessionHistory,
  sessionToCsv,
  buildCsvFilename,
  getSchoolAbbr,
  getDeptAbbreviation,
  isSchoolTime,
  loadActiveSemester,
  saveActiveSemester,
};
