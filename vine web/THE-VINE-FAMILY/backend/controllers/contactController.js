const { validationResult } = require('express-validator');
const { pool } = require('../config/db');
const { sendContactReply } = require('../utils/email');

// @desc    Submit contact message (public)
exports.submitMessage = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, subject, message } = req.body;

    const [result] = await pool.query(
      'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
      [name, email, subject || null, message]
    );

    // Send auto-reply
    try {
      await sendContactReply({ name, email });
    } catch (emailErr) {
      console.warn('Auto-reply not sent:', emailErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Message sent successfully. We will get back to you soon!'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all messages (admin)
exports.getMessages = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT * FROM contact_messages ORDER BY is_read ASC, created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM contact_messages');
    const [unreadResult] = await pool.query('SELECT COUNT(*) as unread FROM contact_messages WHERE is_read = FALSE');

    res.status(200).json({
      success: true,
      data: rows,
      unread: unreadResult[0].unread,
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

// @desc    Get single message (admin)
exports.getMessage = async (req, res, next) => {
  try {
    await pool.query('UPDATE contact_messages SET is_read = TRUE WHERE id = ?', [req.params.id]);
    const [rows] = await pool.query('SELECT * FROM contact_messages WHERE id = ?', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// @desc    Reply to message (admin)
exports.replyMessage = async (req, res, next) => {
  try {
    const { reply } = req.body;
    const [result] = await pool.query(
      'UPDATE contact_messages SET reply = ?, is_replied = TRUE, replied_by = ?, replied_at = NOW() WHERE id = ?',
      [reply, req.user.id, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }

    // Get message to send email reply
    const [rows] = await pool.query('SELECT name, email, reply FROM contact_messages WHERE id = ?', [req.params.id]);

    res.status(200).json({ success: true, message: 'Reply sent successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete message (admin)
exports.deleteMessage = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Message not found' });
    }
    res.status(200).json({ success: true, message: 'Message deleted successfully' });
  } catch (err) {
    next(err);
  }
};
