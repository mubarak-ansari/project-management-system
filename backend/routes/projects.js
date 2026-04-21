const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const db = require('../db');

const router = express.Router();

// Get all projects
router.get('/', authenticateToken, async (req, res) => {
  try {
    let query = 'SELECT * FROM projects';
    let params = [];

    // If not admin, show only assigned projects
    if (req.user.role !== 'admin') {
      query = `
        SELECT p.* FROM projects p
        JOIN project_assignments pa ON p.id = pa.project_id
        WHERE pa.user_id = ?
      `;
      params = [req.user.id];
    }

    const [projects] = await db.promise().query(query, params);
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create project
router.post('/', authenticateToken, authorizeRoles('admin', 'manager'), [
  body('name').notEmpty().withMessage('Project name is required'),
  body('description').optional(),
  body('start_date').optional().isDate().withMessage('Invalid start date'),
  body('end_date').optional().isDate().withMessage('Invalid end date')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, description, start_date, end_date } = req.body;

  try {
    const [result] = await db.promise().query(
      'INSERT INTO projects (name, description, start_date, end_date, created_by) VALUES (?, ?, ?, ?, ?)',
      [name, description, start_date, end_date, req.user.id]
    );

    res.status(201).json({ message: 'Project created successfully', projectId: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Assign project to user
router.post('/:id/assign', authenticateToken, authorizeRoles('admin', 'manager'), [
  body('user_id').isInt().withMessage('Valid user ID is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const projectId = req.params.id;
  const { user_id } = req.body;

  try {
    // Check if project exists
    const [projects] = await db.promise().query('SELECT id FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check if user exists
    const [users] = await db.promise().query('SELECT id FROM users WHERE id = ?', [user_id]);
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Assign project
    await db.promise().query(
      'INSERT INTO project_assignments (project_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE assigned_at = CURRENT_TIMESTAMP',
      [projectId, user_id]
    );

    res.json({ message: 'Project assigned successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update work progress
router.put('/:id/progress', authenticateToken, [
  body('progress_percentage').isInt({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100'),
  body('notes').optional()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const projectId = req.params.id;
  const { progress_percentage, notes } = req.body;

  try {
    // Check if user is assigned to project
    const [assignments] = await db.promise().query(
      'SELECT id FROM project_assignments WHERE project_id = ? AND user_id = ?',
      [projectId, req.user.id]
    );
    if (assignments.length === 0 && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not assigned to this project' });
    }

    // Update or insert progress
    await db.promise().query(
      'INSERT INTO work_progress (project_id, user_id, progress_percentage, notes) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE progress_percentage = VALUES(progress_percentage), notes = VALUES(notes), updated_at = CURRENT_TIMESTAMP',
      [projectId, req.user.id, progress_percentage, notes]
    );

    res.json({ message: 'Progress updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get project details with assignments and progress
router.get('/:id', authenticateToken, async (req, res) => {
  const projectId = req.params.id;

  try {
    // Get project
    const [projects] = await db.promise().query('SELECT * FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const project = projects[0];

    // Check permissions
    if (req.user.role !== 'admin') {
      const [assignments] = await db.promise().query(
        'SELECT id FROM project_assignments WHERE project_id = ? AND user_id = ?',
        [projectId, req.user.id]
      );
      if (assignments.length === 0) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    // Get assignments
    const [assignments] = await db.promise().query(`
      SELECT pa.*, u.name, u.email, wp.progress_percentage, wp.notes, wp.updated_at as progress_updated_at
      FROM project_assignments pa
      JOIN users u ON pa.user_id = u.id
      LEFT JOIN work_progress wp ON pa.project_id = wp.project_id AND pa.user_id = wp.user_id
      WHERE pa.project_id = ?
    `, [projectId]);

    res.json({ ...project, assignments });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove user from project
router.delete('/:id/assign/:userId', authenticateToken, authorizeRoles('admin', 'manager'), async (req, res) => {
  const projectId = req.params.id;
  const userId = req.params.userId;

  try {
    // Check if project exists
    const [projects] = await db.promise().query('SELECT id FROM projects WHERE id = ?', [projectId]);
    if (projects.length === 0) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Remove assignment
    await db.promise().query(
      'DELETE FROM project_assignments WHERE project_id = ? AND user_id = ?',
      [projectId, userId]
    );

    // Also remove any progress records
    await db.promise().query(
      'DELETE FROM work_progress WHERE project_id = ? AND user_id = ?',
      [projectId, userId]
    );

    res.json({ message: 'User removed from project successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;