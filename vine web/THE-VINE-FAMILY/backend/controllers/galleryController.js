const { pool } = require('../config/db');

// @desc    Get all gallery images
exports.getGallery = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 30;
    const offset = (page - 1) * limit;

    const [rows] = await pool.query(
      'SELECT g.*, u.name as uploaded_by_name FROM gallery g LEFT JOIN users u ON g.uploaded_by = u.id WHERE g.is_active = TRUE ORDER BY g.created_at DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );

    const [countResult] = await pool.query('SELECT COUNT(*) as total FROM gallery WHERE is_active = TRUE');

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

// @desc    Upload gallery image
exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image' });
    }

    const { title, caption, category } = req.body;

    const [result] = await pool.query(
      'INSERT INTO gallery (title, image, caption, category, uploaded_by) VALUES (?, ?, ?, ?, ?)',
      [title || 'Gallery Image', req.file.filename, caption || null, category || 'general', req.user.id]
    );

    res.status(201).json({
      success: true,
      data: { id: result.insertId, image: req.file.filename, title },
      message: 'Image uploaded successfully'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update gallery image
exports.updateImage = async (req, res, next) => {
  try {
    const { title, caption, category } = req.body;
    const image = req.file ? req.file.filename : undefined;

    let query = 'UPDATE gallery SET title = COALESCE(?, title), caption = COALESCE(?, caption), category = COALESCE(?, category)';
    const params = [title, caption, category];

    if (image) {
      query += ', image = ?';
      params.push(image);
    }

    query += ' WHERE id = ?';
    params.push(req.params.id);

    const [result] = await pool.query(query, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }

    res.status(200).json({ success: true, message: 'Image updated successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete gallery image
exports.deleteImage = async (req, res, next) => {
  try {
    const [result] = await pool.query('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Image not found' });
    }
    res.status(200).json({ success: true, message: 'Image deleted successfully' });
  } catch (err) {
    next(err);
  }
};
