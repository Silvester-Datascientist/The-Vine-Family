const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

// @desc    Get all members (public)
exports.getMembers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const search = req.query.search || '';
    const role = req.query.role || '';

    let query = 'SELECT * FROM members WHERE is_active = TRUE';
    let countQuery = 'SELECT COUNT(*) as total FROM members WHERE is_active = TRUE';
    const params = [];
    const countParams = [];

    if (search) {
      query += ' AND (name LIKE ? OR bio LIKE ? OR course LIKE ?)';
      countQuery += ' AND (name LIKE ? OR bio LIKE ? OR course LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
      countParams.push(s, s, s);
    }

    if (role) {
      query += ' AND role = ?';
      countQuery += ' AND role = ?';
      params.push(role);
      countParams.push(role);
    }

    query += ' ORDER BY display_order ASC, created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [rows] = await pool.query(query, params);
    const [countResult] = await pool.query(countQuery, countParams);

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

// @desc    Get single member
exports.getMember = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM members WHERE id = ? AND is_active = TRUE', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// @desc    Create member (admin)
exports.createMember = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, role, bio, course, favorite_verse, skills, ministry, social_whatsapp, social_instagram, social_email, display_order } = req.body;
    const photo = req.file ? req.file.filename : 'default.png';

    const [result] = await pool.query(
      'INSERT INTO members (name, role, bio, course, favorite_verse, skills, ministry, photo, social_whatsapp, social_instagram, social_email, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, role, bio || null, course || null, favorite_verse || null, skills || null, ministry || null, photo, social_whatsapp || null, social_instagram || null, social_email || null, display_order || 0]
    );

    res.status(201).json({ success: true, data: { id: result.insertId, name, role }, message: 'Member created successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Update member (admin)
exports.updateMember = async (req, res, next) => {
  try {
    const { name, role, bio, course, favorite_verse, skills, ministry, social_whatsapp, social_instagram, social_email, is_featured, display_order, is_active } = req.body;
    const photo = req.file ? req.file.filename : undefined;

    let query = 'UPDATE members SET name = COALESCE(?, name), role = COALESCE(?, role), bio = COALESCE(?, bio), course = COALESCE(?, course), favorite_verse = COALESCE(?, favorite_verse), skills = COALESCE(?, skills), ministry = COALESCE(?, ministry), social_whatsapp = COALESCE(?, social_whatsapp), social_instagram = COALESCE(?, social_instagram), social_email = COALESCE(?, social_email)';
    const params = [name, role, bio, course, favorite_verse, skills, ministry, social_whatsapp, social_instagram, social_email];

    if (photo) {
      query += ', photo = ?';
      params.push(photo);
    }

    if (is_featured !== undefined) { query += ', is_featured = ?'; params.push(is_featured); }
    if (display_order !== undefined) { query += ', display_order = ?'; params.push(display_order); }
    if (is_active !== undefined) { query += ', is_active = ?'; params.push(is_active); }

    query += ' WHERE id = ?';
    params.push(req.params.id);

    const [result] = await pool.query(query, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    res.status(200).json({ success: true, message: 'Member updated successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete member (admin)
exports.deleteMember = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM members WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.status(200).json({ success: true, message: 'Member deleted successfully' });
  } catch (err) {
    next(err);
  }
};
