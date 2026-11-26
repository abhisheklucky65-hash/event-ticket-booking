import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-indigo-700 text-white px-4 py-3 flex items-center gap-4 flex-wrap">
      <Link to="/" className="text-xl font-bold">🎟️ EventBook</Link>
      <Link to="/" className="hover:underline">Events</Link>
      {user && <Link to="/my-bookings" className="hover:underline">My Bookings</Link>}
      {user?.role === 'organizer' && <Link to="/organizer" className="hover:underline">Organizer</Link>}
      {user?.role === 'admin' && <Link to="/admin" className="hover:underline">Admin</Link>}
      <span className="flex-1" />
      {user ? (
        <>
          <span className="text-sm">Hi, {user.name} ({user.role})</span>
          <button onClick={handleLogout} className="bg-white text-indigo-700 px-3 py-1 rounded-lg font-medium">Logout</button>
        </>
      ) : (
        <>
          <Link to="/login" className="hover:underline">Login</Link>
          <Link to="/register" className="bg-white text-indigo-700 px-3 py-1 rounded-lg font-medium">Register</Link>
        </>
      )}
    </nav>
  );
}
