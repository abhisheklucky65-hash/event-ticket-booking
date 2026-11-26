const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// GET /api/admin/stats — totals for the admin dashboard
const getStats = async (req, res) => {
  try {
    const [users, events, bookings, pendingEvents] = await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Booking.countDocuments({ status: 'booked' }),
      Event.countDocuments({ status: 'pending' }),
    ]);
    // Total revenue = sum of totalPrice of all active (booked) bookings
    const revenue = await Booking.aggregate([
      { $match: { status: 'booked' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    res.json({
      totalUsers: users,
      totalEvents: events,
      totalBookings: bookings,
      pendingEvents,
      totalRevenue: revenue[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users — every user (passwords are stripped by the model)
const getUsers = async (req, res) => {
  res.json(await User.find().sort({ createdAt: -1 }));
};

// GET /api/admin/events — every event, any status (for approval)
const getAllEvents = async (req, res) => {
  res.json(
    await Event.find().populate('organizer', 'name email').sort({ createdAt: -1 })
  );
};

// PUT /api/admin/events/:id/approve  |  /reject — admin approval workflow
const setEventStatus = (status) => async (req, res) => {
  const event = await Event.findByIdAndUpdate(
    req.params.id, { status }, { new: true }
  );
  if (!event) return res.status(404).json({ message: 'Event not found' });
  res.json(event);
};

// GET /api/admin/bookings — every booking in the system
const getAllBookings = async (req, res) => {
  res.json(
    await Booking.find()
      .populate('event', 'title date price')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
  );
};

// DELETE /api/admin/users/:id — remove a user (never yourself, never another admin)
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user._id.toString() === req.user._id.toString() || user.role === 'admin') {
    return res.status(400).json({ message: 'Cannot delete yourself or another admin' });
  }
  await user.deleteOne();
  res.json({ message: 'User deleted' });
};

module.exports = {
  getStats, getUsers, getAllEvents,
  approveEvent: setEventStatus('approved'),
  rejectEvent: setEventStatus('rejected'),
  getAllBookings, deleteUser,
};
