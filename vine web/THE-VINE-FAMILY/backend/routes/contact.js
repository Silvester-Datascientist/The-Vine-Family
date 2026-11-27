const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { submitMessage, getMessages, getMessage, replyMessage, deleteMessage } = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');

const messageValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
  body('message').notEmpty().withMessage('Message is required')
];

router.post('/', messageValidation, submitMessage);
router.get('/', protect, authorize('admin'), getMessages);
router.get('/:id', protect, authorize('admin'), getMessage);
router.post('/:id/reply', protect, authorize('admin'), replyMessage);
router.delete('/:id', protect, authorize('admin'), deleteMessage);

module.exports = router;
