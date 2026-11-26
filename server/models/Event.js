const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Concert', 'Tech Fest', 'Sports', 'Comedy', 'Workshop', 'Food Fest', 'Other'],
    },
    date: { type: Date, required: true },
    venue: { type: String, required: true },
    city: { type: String, required: true, default: 'Lucknow' },
    price: { type: Number, required: true, min: 0 }, // price per ticket (₹)
    totalSeats: { type: Number, required: true, min: 1 },
    availableSeats: { type: Number, required: true, min: 0 },
    // Who created it — only this organizer (or an admin) may edit/delete it
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Admin approval workflow: users only see 'approved' events
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);
