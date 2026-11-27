const { validationResult } = require('express-validator');
const { pool } = require('../config/db');
const { sendPrayerConfirmation } = require('../utils/email');

// @desc    Submit prayer request (public)
exports.submitPrayerRequest = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, request, is_anonymous, is_public } = req.body;

    const [result] = await pool.query(
      'INSERT INTO prayer_requests (name, email, request, is_anonymous, is_public, submitted_by) VALUES (?, ?, ?, ?, ?, ?)',
      [is_anonymous ? 'Anonymous' : (name || 'Anonymous'), email || null, request, is_anonymous || false, is_public || false, req.user ? req.user.id : null]
    );

    try {
      await sendPrayerConfirmation({ name, email, request });
    } catch (emailErr) {
      console.warn('Prayer confirmation email not sent:', emailErr.message);
    }

    res.status(201).json({ success: true, message: 'Prayer request submitted successfully. We are praying for you! 🙏' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get public prayer requests
exports.getPublicPrayerRequests = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, request, is_anonymous, created_at FROM prayer_requests WHERE is_approved = TRUE AND is_public = TRUE AND is_active = TRUE ORDER BY created_at DESC LIMIT 20'
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all prayer requests (admin)
exports.getAllPrayerRequests = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT * FROM prayer_requests ORDER BY is_approved ASC, is_prayed ASC, created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM prayer_requests');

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

// @desc    Approve prayer request (admin)
exports.approvePrayerRequest = async (req, res, next) => {
  try {
    await pool.query('UPDATE prayer_requests SET is_approved = TRUE WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Prayer request approved' });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark prayer request as prayed (admin)
exports.markAsPrayed = async (req, res, next) => {
  try {
    await pool.query('UPDATE prayer_requests SET is_prayed = TRUE, prayed_by = ?, is_approved = TRUE WHERE id = ?', [req.user.id, req.params.id]);
    res.status(200).json({ success: true, message: 'Marked as prayed 🙏' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete prayer request (admin)
exports.deletePrayerRequest = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM prayer_requests WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Prayer request deleted' });
  } catch (err) {
    next(err);
  }
};
