const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { submitPrayerRequest, getPublicPrayerRequests, getAllPrayerRequests, approvePrayerRequest, markAsPrayed, deletePrayerRequest } = require('../controllers/prayerController');
const { protect, authorize } = require('../middleware/auth');

const prayerValidation = [
  body('request').notEmpty().withMessage('Prayer request is required')
];

router.post('/', prayerValidation, submitPrayerRequest);
router.get('/public', getPublicPrayerRequests);
router.get('/all', protect, authorize('admin'), getAllPrayerRequests);
router.put('/:id/approve', protect, authorize('admin'), approvePrayerRequest);
router.put('/:id/prayed', protect, authorize('admin', 'mentor'), markAsPrayed);
router.delete('/:id', protect, authorize('admin'), deletePrayerRequest);

module.exports = router;
