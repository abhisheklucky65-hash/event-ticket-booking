const crypto = require('crypto');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// POST /api/bookings — book tickets for an approved event.
// Overbooking is prevented ATOMICALLY: the seat decrement only succeeds if
// enough seats are still available at that exact moment.
const createBooking = async (req, res) => {
  try {
    const { eventId, quantity } = req.body;
    const qty = Number(quantity);
    if (!eventId || !qty || qty < 1) {
      return res.status(400).json({ message: 'eventId and a quantity of at least 1 are required' });
    }
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.status !== 'approved') {
      return res.status(400).json({ message: 'This event is not open for booking yet' });
    }

    // One atomic update: only decrement when availableSeats >= qty.
    // If two users book the last seats at once, only one update matches.
    const updated = await Event.findOneAndUpdate(
      { _id: eventId, availableSeats: { $gte: qty } },
      { $inc: { availableSeats: -qty } },
      { new: true }
    );
    if (!updated) return res.status(400).json({ message: 'Not enough seats available' });

    const booking = await Booking.create({
      user: req.user._id,
      event: eventId,
      quantity: qty,
      totalPrice: qty * event.price,
      ticketCode: `EB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
    });
    res.status(201).json(await booking.populate('event', 'title date venue city price'));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/my-bookings — the logged-in user's bookings
const myBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('event', 'title date venue city price')
    .sort({ createdAt: -1 });
  res.json(bookings);
};

// GET /api/bookings/organizer — bookings for events the organizer owns
const organizerBookings = async (req, res) => {
  const myEvents = await Event.find({ organizer: req.user._id }).select('_id');
  const bookings = await Booking.find({ event: { $in: myEvents.map((e) => e._id) } })
    .populate('event', 'title date price')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json(bookings);
};

// DELETE /api/bookings/:id — cancel my booking; seats are restored.
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only cancel your own bookings' });
    }
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }
    booking.status = 'cancelled';
    await booking.save();
    // Give the seats back so someone else can book them
    await Event.findByIdAndUpdate(booking.event, { $inc: { availableSeats: booking.quantity } });
    res.json({ message: 'Booking cancelled, seats restored', booking });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBooking, myBookings, organizerBookings, cancelBooking };
