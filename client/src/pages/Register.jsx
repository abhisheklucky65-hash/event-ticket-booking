import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await register(form.name, form.email, form.password, form.role);
      navigate(form.role === 'organizer' ? '/organizer' : '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto card mt-8">
      <h2 className="text-2xl font-bold mb-4">Register</h2>
      {error && <p className="bg-red-100 text-red-700 p-2 rounded mb-3">{error}</p>}
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input className="input" placeholder="Password (min 6 characters)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <label className="text-sm font-medium">I want to
          <select className="input mt-1" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="user">Book tickets (User)</option>
            <option value="organizer">Create events (Organizer)</option>
          </select>
        </label>
        <button className="btn">Create account</button>
      </form>
      <p className="text-sm mt-4">Already have an account? <Link to="/login" className="text-indigo-600 underline">Login</Link></p>
    </div>
  );
}
