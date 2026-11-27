const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

// @desc    Get approved testimonies (public)
exports.getTestimonies = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT id, name, testimony, photo, likes, created_at FROM testimonies WHERE is_approved = TRUE AND is_active = TRUE ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM testimonies WHERE is_approved = TRUE AND is_active = TRUE');

    res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit testimony (public)
exports.submitTestimony = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, testimony } = req.body;
    const photo = req.file ? req.file.filename : 'default.png';

    const [result] = await pool.query(
      'INSERT INTO testimonies (name, testimony, photo, submitted_by) VALUES (?, ?, ?, ?)',
      [name, testimony, photo, req.user ? req.user.id : null]
    );

    res.status(201).json({
      success: true,
      message: 'Testimony submitted successfully. It will be visible after approval.'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Like testimony
exports.likeTestimony = async (req, res, next) => {
  try {
    const [result] = await pool.query('UPDATE testimonies SET likes = likes + 1 WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Testimony not found' });
    }

    const [rows] = await pool.query('SELECT likes FROM testimonies WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, likes: rows[0].likes });
  } catch (err) {
    next(err);
  }
};

// Admin: Get all testimonies (including unapproved)
exports.getAllTestimonies = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT t.*, u.name as submitted_by_name FROM testimonies t LEFT JOIN users u ON t.submitted_by = u.id ORDER BY t.is_approved ASC, t.created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM testimonies');

    res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve testimony (admin)
exports.approveTestimony = async (req, res, next) => {
  try {
    const [result] = await pool.query('UPDATE testimonies SET is_approved = TRUE WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Testimony not found' });
    }
    res.status(200).json({ success: true, message: 'Testimony approved successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete testimony (admin)
exports.deleteTestimony = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM testimonies WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Testimony not found' });
    }
    res.status(200).json({ success: true, message: 'Testimony deleted successfully' });
  } catch (err) {
    next(err);
  }
};
