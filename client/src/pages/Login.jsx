import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const user = await login(email, password);
      // Role-based redirect after login
      navigate(user.role === 'admin' ? '/admin' : user.role === 'organizer' ? '/organizer' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  // One-click demo login (password is 123456 for all demo accounts)
  const demoLogin = (demoEmail) => async () => {
    try {
      const user = await login(demoEmail, '123456');
      navigate(user.role === 'admin' ? '/admin' : user.role === 'organizer' ? '/organizer' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed — run the seed first (npm run seed)');
    }
  };

  return (
    <div className="max-w-md mx-auto card mt-8">
      <h2 className="text-2xl font-bold mb-4">Login</h2>
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="input" placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button className="btn">Login</button>
      </form>
      <p className="text-sm mt-4">No account? <Link to="/register" className="text-indigo-600 underline">Register</Link></p>
      <div className="mt-4 border-t pt-3">
        <p className="text-sm font-semibold mb-2">Demo logins (password: 123456)</p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-outline text-sm" onClick={demoLogin('user@eventbook.in')}>User</button>
          <button className="btn-outline text-sm" onClick={demoLogin('organizer@eventbook.in')}>Organizer</button>
          <button className="btn-outline text-sm" onClick={demoLogin('admin@eventbook.in')}>Admin</button>
        </div>
      </div>
    </div>
  );
}
