const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent, rsvpEvent, getEventAttendees, getAllEvents } = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../utils/upload');

const eventValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('event_date').notEmpty().withMessage('Event date is required')
];

router.get('/', getEvents);
router.get('/all', protect, authorize('admin'), getAllEvents);
router.get('/:id', getEvent);
router.post('/', protect, authorize('admin', 'mentor'), upload.single('image'), eventValidation, createEvent);
router.put('/:id', protect, authorize('admin'), upload.single('image'), updateEvent);
router.delete('/:id', protect, authorize('admin'), deleteEvent);
router.post('/:id/rsvp', rsvpEvent);
router.get('/:id/attendees', protect, authorize('admin'), getEventAttendees);

module.exports = router;
