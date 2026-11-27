const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getGallery, uploadImage, updateImage, deleteImage } = require('../controllers/galleryController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../utils/upload');

router.get('/', getGallery);
router.post('/', protect, authorize('admin', 'mentor'), upload.single('image'), uploadImage);
router.put('/:id', protect, authorize('admin', 'mentor'), upload.single('image'), updateImage);
router.delete('/:id', protect, authorize('admin'), deleteImage);

module.exports = router;
