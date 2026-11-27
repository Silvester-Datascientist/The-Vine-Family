const express = require('express');
const router = express.Router();
const { getDevotions, createDevotion, deleteDevotion, getSettings, updateSettings, getDashboardStats } = require('../controllers/generalController');
const { protect, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

router.get('/devotions', getDevotions);
router.post('/devotions', protect, authorize('admin', 'mentor'), [
  body('title').notEmpty().trim(),
  body('content').notEmpty()
], createDevotion);
router.delete('/devotions/:id', protect, authorize('admin'), deleteDevotion);

router.get('/settings', getSettings);
router.put('/settings', protect, authorize('admin'), updateSettings);

router.get('/dashboard', protect, authorize('admin'), getDashboardStats);

module.exports = router;
