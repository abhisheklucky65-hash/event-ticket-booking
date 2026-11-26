import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);

  const load = async () => {
    const [ev, bk] = await Promise.all([
      api.get('/events/organizer/my-events'),
      api.get('/bookings/organizer'),
    ]);
    setEvents(ev.data);
    setBookings(bk.data);
  };
  useEffect(() => { load(); }, []);

  // Sales stats — only active (booked) bookings count
  const active = bookings.filter((b) => b.status === 'booked');
  const ticketsSold = active.reduce((s, b) => s + b.quantity, 0);
  const revenue = active.reduce((s, b) => s + b.totalPrice, 0);

  const remove = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    await api.delete(`/events/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Organizer Dashboard</h1>
        <Link to="/organizer/create" className="btn">+ Create Event</Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card text-center"><p className="text-2xl font-bold">{events.length}</p><p className="text-gray-600">My Events</p></div>
        <div className="card text-center"><p className="text-2xl font-bold">{ticketsSold}</p><p className="text-gray-600">Tickets Sold</p></div>
        <div className="card text-center"><p className="text-2xl font-bold">₹{revenue}</p><p className="text-gray-600">Total Revenue</p></div>
      </div>

      <h2 className="text-xl font-bold mb-2">My Events</h2>
      <div className="flex flex-col gap-3 mb-6">
        {events.length === 0 && <p>No events yet — create your first one!</p>}
        {events.map((e) => (
          <div key={e._id} className="card flex flex-wrap items-center gap-3">
            <div className="flex-1">
              <p className="font-bold">{e.title}</p>
              <p className="text-sm text-gray-600">{new Date(e.date).toLocaleDateString('en-IN')} · {e.venue}, {e.city} · ₹{e.price} · {e.availableSeats}/{e.totalSeats} seats left</p>
            </div>
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${e.status === 'approved' ? 'bg-green-100 text-green-800' : e.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>{e.status}</span>
            <Link to={`/organizer/edit/${e._id}`} className="btn-outline text-sm">Edit</Link>
            <button className="btn-outline text-sm text-red-600" onClick={() => remove(e._id)}>Delete</button>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-2">Bookings on my events</h2>
      <div className="flex flex-col gap-2">
        {bookings.length === 0 && <p>No bookings yet.</p>}
        {bookings.map((b) => (
          <div key={b._id} className="card !py-3 flex flex-wrap gap-3 text-sm">
            <span className="font-semibold">{b.event?.title}</span>
            <span>{b.user?.name} ({b.user?.email})</span>
            <span>{b.quantity} ticket(s) · ₹{b.totalPrice}</span>
            <span className="font-mono">{b.ticketCode}</span>
            <span>{b.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
