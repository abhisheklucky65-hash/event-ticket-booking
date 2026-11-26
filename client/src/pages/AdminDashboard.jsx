import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);

  const load = async () => {
    const [s, u, e, b] = await Promise.all([
      api.get('/admin/stats'), api.get('/admin/users'),
      api.get('/admin/events'), api.get('/admin/bookings'),
    ]);
    setStats(s.data); setUsers(u.data); setEvents(e.data); setBookings(b.data);
  };
  useEffect(() => { load(); }, []);

  const decide = async (id, action) => {
    await api.put(`/admin/events/${id}/${action}`);
    load();
  };
  const removeUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    await api.delete(`/admin/users/${id}`);
    load();
  };

  const pending = events.filter((e) => e.status === 'pending');

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[['Users', stats.totalUsers], ['Events', stats.totalEvents], ['Bookings', stats.totalBookings],
            ['Pending', stats.pendingEvents], ['Revenue ₹', stats.totalRevenue]].map(([label, value]) => (
            <div key={label} className="card text-center"><p className="text-2xl font-bold">{value}</p><p className="text-gray-600">{label}</p></div>
          ))}
        </div>
      )}

      <h2 className="text-xl font-bold mb-2">Pending Events ({pending.length})</h2>
      <div className="flex flex-col gap-2 mb-6">
        {pending.length === 0 && <p>No events awaiting approval.</p>}
        {pending.map((e) => (
          <div key={e._id} className="card !py-3 flex flex-wrap items-center gap-3">
            <div className="flex-1"><b>{e.title}</b> <span className="text-sm text-gray-600">by {e.organizer?.name} · {new Date(e.date).toLocaleDateString('en-IN')} · ₹{e.price}</span></div>
            <button className="btn !py-1" onClick={() => decide(e._id, 'approve')}>Approve</button>
            <button className="btn-outline !py-1 text-red-600" onClick={() => decide(e._id, 'reject')}>Reject</button>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-2">All Events</h2>
      <div className="flex flex-col gap-2 mb-6">
        {events.map((e) => (
          <div key={e._id} className="card !py-2 flex gap-3 text-sm">
            <span className="flex-1 font-semibold">{e.title}</span><span>{e.category}</span><span>{e.status}</span><span>{e.availableSeats}/{e.totalSeats} left</span>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-2">All Bookings</h2>
      <div className="flex flex-col gap-2 mb-6">
        {bookings.map((b) => (
          <div key={b._id} className="card !py-2 flex flex-wrap gap-3 text-sm">
            <span className="font-semibold">{b.event?.title}</span><span>{b.user?.name}</span>
            <span>{b.quantity} ticket(s) · ₹{b.totalPrice}</span><span className="font-mono">{b.ticketCode}</span><span>{b.status}</span>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-2">Users</h2>
      <div className="flex flex-col gap-2">
        {users.map((u) => (
          <div key={u._id} className="card !py-2 flex flex-wrap gap-3 text-sm items-center">
            <span className="flex-1 font-semibold">{u.name} ({u.email})</span><span>{u.role}</span>
            {u.role !== 'admin' && <button className="btn-outline !py-1 text-sm text-red-600" onClick={() => removeUser(u._id)}>Delete</button>}
          </div>
        ))}
      </div>
    </div>
  );
}
