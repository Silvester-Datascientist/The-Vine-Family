const { validationResult } = require('express-validator');
const { pool } = require('../config/db');

// @desc    Get all events (public)
exports.getEvents = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT e.*, (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id) as attendees FROM events e WHERE e.is_active = TRUE AND e.event_date >= CURDATE() ORDER BY e.event_date ASC'
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single event
exports.getEvent = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT e.*, (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id) as attendees FROM events e WHERE e.id = ?',
      [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ success: false, message: 'Event not found' });
    res.status(200).json({ success: true, data: rows[0] });
  } catch (err) {
    next(err);
  }
};

// @desc    Create event (admin)
exports.createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, event_date, event_time, location, category, max_attendees } = req.body;
    const image = req.file ? req.file.filename : 'default.png';

    const [result] = await pool.query(
      'INSERT INTO events (title, description, event_date, event_time, location, category, image, max_attendees, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [title, description || null, event_date, event_time || null, location || null, category || 'general', image, max_attendees || 0, req.user.id]
    );

    res.status(201).json({ success: true, data: { id: result.insertId }, message: 'Event created successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Update event (admin)
exports.updateEvent = async (req, res, next) => {
  try {
    const { title, description, event_date, event_time, location, category, max_attendees } = req.body;
    const image = req.file ? req.file.filename : undefined;

    let query = 'UPDATE events SET title = COALESCE(?, title), description = COALESCE(?, description), event_date = COALESCE(?, event_date), event_time = COALESCE(?, event_time), location = COALESCE(?, location), category = COALESCE(?, category), max_attendees = COALESCE(?, max_attendees)';
    const params = [title, description, event_date, event_time, location, category, max_attendees];

    if (image) { query += ', image = ?'; params.push(image); }
    query += ' WHERE id = ?';
    params.push(req.params.id);

    const [result] = await pool.query(query, params);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Event not found' });

    res.status(200).json({ success: true, message: 'Event updated successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete event (admin)
exports.deleteEvent = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.status(200).json({ success: true, message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    RSVP to event (public)
exports.rsvpEvent = async (req, res, next) => {
  try {
    const { name, email, phone, status } = req.body;

    // Check if already RSVP'd
    const [existing] = await pool.query('SELECT id FROM event_rsvps WHERE event_id = ? AND email = ?', [req.params.id, email]);
    if (existing.length) {
      return res.status(400).json({ success: false, message: 'You have already RSVP\'d to this event' });
    }

    const [result] = await pool.query(
      'INSERT INTO event_rsvps (event_id, name, email, phone, status) VALUES (?, ?, ?, ?, ?)',
      [req.params.id, name, email, phone || null, status || 'attending']
    );

    res.status(201).json({ success: true, message: 'RSVP confirmed! See you there! 🙏' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get event attendees (admin)
exports.getEventAttendees = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM event_rsvps WHERE event_id = ? ORDER BY created_at', [req.params.id]);
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all events for admin
exports.getAllEvents = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT e.*, u.name as created_by_name, (SELECT COUNT(*) FROM event_rsvps WHERE event_id = e.id) as attendees FROM events e LEFT JOIN users u ON e.created_by = u.id ORDER BY e.event_date DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM events');

    res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        page, limit,
        total: countResult[0].total,
        pages: Math.ceil(countResult[0].total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
};
