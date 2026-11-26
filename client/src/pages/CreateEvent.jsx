import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const CATEGORIES = ['Concert', 'Tech Fest', 'Sports', 'Comedy', 'Workshop', 'Food Fest', 'Other'];
const EMPTY = { title: '', description: '', category: 'Concert', date: '', venue: '', city: 'Lucknow', price: '', totalSeats: '' };

export default function CreateEvent() {
  const { id } = useParams(); // present when editing
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    api.get(`/events/${id}`).then((res) => {
      const e = res.data;
      // datetime-local needs "YYYY-MM-DDTHH:mm"
      setForm({ ...e, date: e.date.slice(0, 16), price: String(e.price), totalSeats: String(e.totalSeats) });
    });
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, price: Number(form.price), totalSeats: Number(form.totalSeats) };
      if (id) await api.put(`/events/${id}`, payload);
      else await api.post('/events', payload);
      navigate('/organizer');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save event');
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="max-w-xl mx-auto card">
      <h2 className="text-2xl font-bold mb-1">{id ? 'Edit Event' : 'Create Event'}</h2>
      {!id && <p className="text-sm text-gray-600 mb-4">New events start as <b>pending</b> — an admin approves them before users can see them.</p>}
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="input" placeholder="Event title" value={form.title} onChange={set('title')} required />
        <textarea className="input" placeholder="Description" rows="3" value={form.description} onChange={set('description')} required />
        <div className="grid grid-cols-2 gap-3">
          <select className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input className="input" type="datetime-local" value={form.date} onChange={set('date')} required />
          <input className="input" placeholder="Venue" value={form.venue} onChange={set('venue')} required />
          <input className="input" placeholder="City" value={form.city} onChange={set('city')} required />
          <input className="input" type="number" min="0" placeholder="Price per ticket (₹)" value={form.price} onChange={set('price')} required />
          <input className="input" type="number" min="1" placeholder="Total seats" value={form.totalSeats} onChange={set('totalSeats')} required />
        </div>
        <button className="btn">{id ? 'Save Changes' : 'Create Event'}</button>
      </form>
    </div>
  );
}
