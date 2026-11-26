const Event = require('../models/Event');

// GET /api/events?search=&category=&date=YYYY-MM-DD
// Public: only APPROVED events are listed, so pending events stay hidden
// until an admin approves them.
const listEvents = async (req, res) => {
  try {
    const { search, category, date } = req.query;
    const filter = { status: 'approved' };
    if (search) filter.title = { $regex: search, $options: 'i' };
    if (category) filter.category = category;
    if (date) {
      const day = new Date(date);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      filter.date = { $gte: day, $lt: next };
    }
    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ date: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/events/:id — public for approved events; owners/admins may also
// view their own pending/rejected events.
const getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/events — organizer/admin only. New events start as 'pending'.
const createEvent = async (req, res) => {
  try {
    const { title, description, category, date, venue, city, price, totalSeats } = req.body;
    const event = await Event.create({
      title, description, category, date, venue, city,
      price, totalSeats, availableSeats: totalSeats, // all seats free at first
      organizer: req.user._id, status: 'pending',
    });
    res.status(201).json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// GET /api/events/organizer/my-events — the logged-in organizer's own events
const myEvents = async (req, res) => {
  const events = await Event.find({ organizer: req.user._id }).sort({ date: 1 });
  res.json(events);
};

// PUT /api/events/:id — only the owning organizer, or an admin
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own events' });
    }
    // Keep availableSeats in step if totalSeats changes
    if (req.body.totalSeats != null) {
      const sold = event.totalSeats - event.availableSeats;
      if (req.body.totalSeats < sold) {
        return res.status(400).json({ message: `Cannot reduce seats below ${sold} already sold` });
      }
      req.body.availableSeats = req.body.totalSeats - sold;
    }
    Object.assign(event, req.body);
    await event.save();
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE /api/events/:id — only the owning organizer, or an admin
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    const isOwner = event.organizer.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own events' });
    }
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { listEvents, getEvent, createEvent, myEvents, updateEvent, deleteEvent };
