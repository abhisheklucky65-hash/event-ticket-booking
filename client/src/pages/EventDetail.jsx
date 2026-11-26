import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/events/${id}`).then((res) => setEvent(res.data)).catch(() => setError('Event not found'));
  }, [id]);

  const book = async () => {
    if (!user) return navigate('/login');
    setError(''); setMessage('');
    try {
      const { data } = await api.post('/bookings', { eventId: id, quantity: qty });
      setMessage(`Booked! Your ticket code is ${data.ticketCode} — total ₹${data.totalPrice}. See My Bookings.`);
      setEvent({ ...event, availableSeats: event.availableSeats - qty });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  if (error) return <p className="bg-red-100 text-red-700 p-3 rounded">{error}</p>;
  if (!event) return <p className="p-6">Loading...</p>;

  return (
    <div className="card max-w-2xl mx-auto">
      <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">{event.category}</span>
      <h1 className="text-3xl font-bold mt-2">{event.title}</h1>
      <p className="text-gray-700 mt-2">{event.description}</p>
      <p className="mt-3">📅 {new Date(event.date).toLocaleString('en-IN')}</p>
      <p>📍 {event.venue}, {event.city}</p>
      <p>👤 Organized by {event.organizer?.name}</p>
      <p className="mt-2 text-xl font-bold text-indigo-700">₹{event.price} / ticket</p>
      <p className="text-gray-600">{event.availableSeats} of {event.totalSeats} seats left</p>

      {message && <p className="bg-green-100 text-green-800 p-3 rounded mt-4">{message}</p>}
      {error && <p className="bg-red-100 text-red-700 p-3 rounded mt-4">{error}</p>}

      <div className="flex items-center gap-3 mt-5">
        <label>Tickets:
          <input className="input !w-20 ml-2" type="number" min="1" max={event.availableSeats}
            value={qty} onChange={(e) => setQty(Number(e.target.value))} />
        </label>
        <span className="font-semibold">Total: ₹{qty * event.price}</span>
        <button className="btn" onClick={book} disabled={event.availableSeats === 0}>
          {event.availableSeats === 0 ? 'Sold Out' : 'Book Now'}
        </button>
      </div>
      {!user && <p className="text-sm mt-3"><Link to="/login" className="text-indigo-600 underline">Login</Link> to book tickets.</p>}
    </div>
  );
}
