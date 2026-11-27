const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

// @desc    Get all devotions (public)
exports.getDevotions = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT d.*, u.name as author_name FROM devotions d LEFT JOIN users u ON d.posted_by = u.id WHERE d.is_active = TRUE ORDER BY d.created_at DESC LIMIT 20'
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// @desc    Create devotion (admin)
exports.createDevotion = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, verse, content, author } = req.body;

    const [result] = await pool.query(
      'INSERT INTO devotions (title, verse, content, author, posted_by) VALUES (?, ?, ?, ?, ?)',
      [title, verse || null, content, author || req.user.name, req.user.id]
    );

    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Devotion created successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete devotion (admin)
exports.deleteDevotion = async (req, res, next) => {
  try {
    await pool.query('UPDATE devotions SET is_active = FALSE WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Devotion deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get settings
exports.getSettings = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1');
    res.status(200).json({ success: true, data: rows[0] || {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Update settings (admin)
exports.updateSettings = async (req, res, next) => {
  try {
    const { site_name, site_description, footer_text, about_text, contact_email, contact_phone, social_whatsapp, social_instagram, social_twitter } = req.body;

    await pool.query(
      'UPDATE settings SET site_name = COALESCE(?, site_name), site_description = COALESCE(?, site_description), footer_text = COALESCE(?, footer_text), about_text = COALESCE(?, about_text), contact_email = COALESCE(?, contact_email), contact_phone = COALESCE(?, contact_phone), social_whatsapp = COALESCE(?, social_whatsapp), social_instagram = COALESCE(?, social_instagram), social_twitter = COALESCE(?, social_twitter) WHERE id = 1',
      [site_name, site_description, footer_text, about_text, contact_email, contact_phone, social_whatsapp, social_instagram, social_twitter]
    );

    res.status(200).json({ success: true, message: 'Settings updated successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard stats (admin)
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [members] = await pool.query('SELECT COUNT(*) as total FROM members WHERE is_active = TRUE');
    const [users] = await pool.query('SELECT COUNT(*) as total FROM users');
    const [events] = await pool.query('SELECT COUNT(*) as total FROM events');
    const [testimonies] = await pool.query('SELECT COUNT(*) as total FROM testimonies WHERE is_approved = TRUE');
    const [messages] = await pool.query('SELECT COUNT(*) as total FROM contact_messages');
    const [unread] = await pool.query('SELECT COUNT(*) as total FROM contact_messages WHERE is_read = FALSE');
    const [prayers] = await pool.query('SELECT COUNT(*) as total FROM prayer_requests');
    const [gallery] = await pool.query('SELECT COUNT(*) as total FROM gallery');
    const [latestMessages] = await pool.query('SELECT id, name, email, subject, is_read, created_at FROM contact_messages ORDER BY created_at DESC LIMIT 5');
    const [upcomingEvents] = await pool.query('SELECT id, title, event_date FROM events WHERE event_date >= CURDATE() AND is_active = TRUE ORDER BY event_date ASC LIMIT 3');

    res.status(200).json({
      success: true,
      data: {
        stats: {
          members: members[0].total,
          users: users[0].total,
          events: events[0].total,
          testimonies: testimonies[0].total,
          messages: messages[0].total,
          unreadMessages: unread[0].total,
          prayerRequests: prayers[0].total,
          galleryImages: gallery[0].total
        },
        latestMessages,
        upcomingEvents
      }
    });
  } catch (err) {
    next(err);
  }
};
