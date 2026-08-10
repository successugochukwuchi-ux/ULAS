/**
 * Local File Storage
 * Handles reading/writing JSON and CSV files to local filesystem for offline/demo mode
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Base directory for data storage
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../../data');

// Ensure directories exist
const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

// Initialize required directories
const initDirectories = () => {
  ensureDir(DATA_DIR);
  ensureDir(path.join(DATA_DIR, 'users'));
  ensureDir(path.join(DATA_DIR, 'sessions'));
  ensureDir(path.join(DATA_DIR, 'history'));
  ensureDir(path.join(DATA_DIR, 'devices'));
  ensureDir(path.join(DATA_DIR, 'settings'));
  ensureDir(path.join(DATA_DIR, 'structure'));
  ensureDir(path.join(DATA_DIR, 'attendances'));
};

initDirectories();

/**
 * Read a JSON file from local storage
 * @param {string} filePath - Relative path to the file
 * @returns {{ data: object|null, exists: boolean }}
 */
export const readJson = (filePath) => {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    if (!fs.existsSync(fullPath)) {
      return { data: null, exists: false };
    }
    const content = fs.readFileSync(fullPath, 'utf-8');
    return { data: JSON.parse(content), exists: true };
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return { data: null, exists: false };
  }
};

/**
 * Write a JSON file to local storage
 * @param {string} filePath - Relative path to the file
 * @param {object} data - Data to write
 * @param {string} message - Commit message (ignored in local mode)
 * @returns {boolean}
 */
export const writeJson = (filePath, data, message = '') => {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    const dir = path.dirname(fullPath);
    ensureDir(dir);
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (error) {
    console.error(`Error writing ${filePath}:`, error.message);
    return false;
  }
};

/**
 * Delete a file from local storage
 * @param {string} filePath - Relative path to the file
 * @param {string} message - Commit message (ignored in local mode)
 * @returns {boolean}
 */
export const deleteFile = (filePath, message = '') => {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
    return true;
  } catch (error) {
    console.error(`Error deleting ${filePath}:`, error.message);
    return false;
  }
};

/**
 * Check if a file exists
 * @param {string} filePath - Relative path to the file
 * @returns {boolean}
 */
export const fileExists = (filePath) => {
  const fullPath = path.join(DATA_DIR, filePath);
  return fs.existsSync(fullPath);
};

/**
 * Get all files in a directory matching a pattern
 * @param {string} dirPath - Relative path to the directory
 * @param {string} extension - File extension to filter by (e.g., '.json')
 * @returns {string[]} Array of filenames
 */
export const listFiles = (dirPath, extension = '') => {
  try {
    const fullPath = path.join(DATA_DIR, dirPath);
    if (!fs.existsSync(fullPath)) {
      return [];
    }
    const files = fs.readdirSync(fullPath);
    if (extension) {
      return files.filter(f => f.endsWith(extension));
    }
    return files;
  } catch (error) {
    console.error(`Error listing ${dirPath}:`, error.message);
    return [];
  }
};

/**
 * Write a CSV file to local storage
 * @param {string} filePath - Relative path to the file
 * @param {string} content - CSV content
 * @returns {boolean}
 */
export const writeCsv = (filePath, content) => {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    const dir = path.dirname(fullPath);
    ensureDir(dir);
    fs.writeFileSync(fullPath, content, 'utf-8');
    return true;
  } catch (error) {
    console.error(`Error writing CSV ${filePath}:`, error.message);
    return false;
  }
};

/**
 * Read a CSV file from local storage
 * @param {string} filePath - Relative path to the file
 * @returns {string|null}
 */
export const readCsv = (filePath) => {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    if (!fs.existsSync(fullPath)) {
      return null;
    }
    return fs.readFileSync(fullPath, 'utf-8');
  } catch (error) {
    console.error(`Error reading CSV ${filePath}:`, error.message);
    return null;
  }
};

/**
 * Generate a SHA-like hash for file versioning (simplified for local mode)
 * @param {string} filePath - Relative path to the file
 * @returns {string|null}
 */
export const getFileSha = (filePath) => {
  try {
    const fullPath = path.join(DATA_DIR, filePath);
    if (!fs.existsSync(fullPath)) {
      return null;
    }
    const stats = fs.statSync(fullPath);
    return `${stats.mtimeMs}-${stats.size}`;
  } catch (error) {
    return null;
  }
};

export default {
  readJson,
  writeJson,
  deleteFile,
  fileExists,
  listFiles,
  writeCsv,
  readCsv,
  getFileSha,
  DATA_DIR
};
