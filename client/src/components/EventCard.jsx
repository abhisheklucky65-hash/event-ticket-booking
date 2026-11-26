import { Link } from 'react-router-dom';

const fmtDate = (d) => new Date(d).toLocaleString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

export default function EventCard({ event }) {
  return (
    <div className="card flex flex-col gap-2">
      <span className="self-start text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">
        {event.category}
      </span>
      <h3 className="text-lg font-bold">{event.title}</h3>
      <p className="text-sm text-gray-600 line-clamp-2">{event.description}</p>
      <p className="text-sm">📅 {fmtDate(event.date)}</p>
      <p className="text-sm">📍 {event.venue}, {event.city}</p>
      <div className="flex items-center justify-between mt-auto pt-2">
        <span className="font-bold text-indigo-700">₹{event.price} / ticket</span>
        <span className="text-sm text-gray-500">{event.availableSeats} seats left</span>
      </div>
      <Link to={`/events/${event._id}`} className="btn text-center mt-2">View & Book</Link>
    </div>
  );
}
