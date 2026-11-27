const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getMembers, getMember, createMember, updateMember, deleteMember } = require('../controllers/memberController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../utils/upload');

const memberValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('role').notEmpty().withMessage('Role is required').trim()
];

router.get('/', getMembers);
router.get('/:id', getMember);
router.post('/', protect, authorize('admin', 'mentor'), upload.single('photo'), memberValidation, createMember);
router.put('/:id', protect, authorize('admin', 'mentor'), upload.single('photo'), updateMember);
router.delete('/:id', protect, authorize('admin'), deleteMember);

module.exports = router;
