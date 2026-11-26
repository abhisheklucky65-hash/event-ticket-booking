import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);

  const load = async () => {
    const { data } = await api.get('/bookings/my-bookings');
    setBookings(data);
  };
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return;
    await api.delete(`/bookings/${id}`);
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">My Bookings</h1>
      {bookings.length === 0 && <p>No bookings yet — browse events and book your first ticket!</p>}
      <div className="flex flex-col gap-3">
        {bookings.map((b) => (
          <div key={b._id} className="card flex flex-wrap items-center gap-4">
            <div className="flex-1">
              <p className="font-bold">{b.event?.title}</p>
              <p className="text-sm text-gray-600">{b.event?.venue}, {b.event?.city} — {b.event && new Date(b.event.date).toLocaleDateString('en-IN')}</p>
              <p className="text-sm">🎫 Ticket code: <b>{b.ticketCode}</b> · {b.quantity} ticket(s) · ₹{b.totalPrice}</p>
            </div>
            <span className={`text-sm font-semibold px-2 py-1 rounded-full ${b.status === 'booked' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>
              {b.status}
            </span>
            {b.status === 'booked' && (
              <button className="btn-outline text-sm" onClick={() => cancel(b._id)}>Cancel</button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
