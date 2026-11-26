import { useEffect, useState } from 'react';
import api from '../api/axios';
import EventCard from '../components/EventCard';

const CATEGORIES = ['Concert', 'Tech Fest', 'Sports', 'Comedy', 'Workshop', 'Food Fest', 'Other'];

export default function Events() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Re-fetch whenever a filter changes (search is debounced by the button too)
  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', { params: { search, category, date } });
      setEvents(data);
    } catch (err) {
      setError('Could not load events — is the backend running on port 5000?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [category, date]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-1">Find your next event 🎉</h1>
      <p className="text-gray-600 mb-4">Concerts, fests, matches & more — in Lucknow and across India.</p>

      <div className="flex flex-wrap gap-2 mb-6">
        <input className="input !w-64" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input !w-44" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input className="input !w-44" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn" onClick={load}>Search</button>
        {(search || category || date) && (
          <button className="btn-outline" onClick={() => { setSearch(''); setCategory(''); setDate(''); }}>Clear</button>
        )}
      </div>

      {loading && <p>Loading events...</p>}
      {error && <p className="bg-red-100 text-red-700 p-3 rounded">{error}</p>}
      {!loading && !error && events.length === 0 && <p>No events match your filters.</p>}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {events.map((e) => <EventCard key={e._id} event={e} />)}
      </div>
    </div>
  );
}
