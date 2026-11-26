const express = require('express');
const {
  getStats, getUsers, getAllEvents, approveEvent, rejectEvent,
  getAllBookings, deleteUser,
} = require('../controllers/adminController');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Every route here is admin-only
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/events', getAllEvents);
router.put('/events/:id/approve', approveEvent);
router.put('/events/:id/reject', rejectEvent);
router.get('/bookings', getAllBookings);

module.exports = router;
