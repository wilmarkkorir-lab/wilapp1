import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register({ username, email, password });
      navigate('/login');
    } catch (err) {
      console.error('Registration error:', err.response?.data || err.message);
      const data = err.response?.data;
      let message = 'Registration failed.';
      if (data) {
        if (typeof data === 'string') {
          message = data;
        } else if (typeof data === 'object') {
          const fieldErrors = [];
          for (const [key, value] of Object.entries(data)) {
            if (Array.isArray(value)) {
              value.forEach((item) => fieldErrors.push(`${key}: ${item}`));
            } else if (typeof value === 'string') {
              fieldErrors.push(`${key}: ${value}`);
            }
          }
          if (fieldErrors.length) {
            message = fieldErrors.join(' | ');
          } else {
            message = JSON.stringify(data);
          }
        }
      }
      setError(message);
    }
  };

  return (
    <div className="auth-page">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Register</h2>
        {error && <p className="error">{error}</p>}
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Register</button>
        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
