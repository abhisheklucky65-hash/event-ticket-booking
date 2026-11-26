const express = require('express');
const {
  listEvents, getEvent, createEvent, myEvents, updateEvent, deleteEvent,
} = require('../controllers/eventController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public
router.get('/', listEvents);
// Organizer's own events — must come BEFORE '/:id' or "organizer" is read as an id
router.get('/organizer/my-events', protect, authorize('organizer', 'admin'), myEvents);
router.get('/:id', getEvent);
// Organizer / admin only
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

module.exports = router;
