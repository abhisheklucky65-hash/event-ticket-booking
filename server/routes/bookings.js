const express = require('express');
const {
  createBooking, myBookings, organizerBookings, cancelBooking,
} = require('../controllers/bookingController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.post('/', protect, createBooking); // any logged-in user
router.get('/my-bookings', protect, myBookings);
router.get('/organizer', protect, authorize('organizer', 'admin'), organizerBookings);
router.delete('/:id', protect, cancelBooking);

module.exports = router;
