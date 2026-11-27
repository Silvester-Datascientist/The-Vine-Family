const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getTestimonies, submitTestimony, likeTestimony, getAllTestimonies, approveTestimony, deleteTestimony } = require('../controllers/testimonyController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../utils/upload');

const testimonyValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('testimony').notEmpty().withMessage('Testimony is required')
];

router.get('/', getTestimonies);
router.get('/all', protect, authorize('admin'), getAllTestimonies);
router.post('/', protect, upload.single('photo'), testimonyValidation, submitTestimony);
router.post('/:id/like', likeTestimony);
router.put('/:id/approve', protect, authorize('admin'), approveTestimony);
router.delete('/:id', protect, authorize('admin'), deleteTestimony);

module.exports = router;
