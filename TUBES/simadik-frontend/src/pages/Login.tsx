import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/login.css';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const res = await api.post('/login.php', { email, password });
      const userData = res.data.user;
      login(userData);
      navigate(userData.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal login. Pastikan XAMPP menyala.');
    } finally { setLoading(false); }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        
        <div className="login-header">
          <img src={logoSimadik} alt="SIMADIK" className="login-logo" />
          <p className="login-brand">SMART GOVERNANCE</p>
          <p className="login-tagline">Layanan Pengaduan Pendidikan Kota Bengkulu</p>
        </div>

        <h2 className="login-title">Login</h2>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label className="login-label">Email</label>
            <input type="email" placeholder="Masukkan email" value={email} onChange={e => setEmail(e.target.value)} required
              className="login-input" />
          </div>
          <div className="login-form-group mb-6">
            <label className="login-label">Password</label>
            <input type="password" placeholder="Masukkan password" value={password} onChange={e => setPassword(e.target.value)} required
              className="login-input" />
          </div>
          <Link to="/forgot-password" className="login-forgot-link">Lupa password?</Link>
          <button type="submit" disabled={loading} className="login-button">
            {loading ? 'Memproses...' : 'Login'}
          </button>
        </form>

        <p className="login-footer">
          Belum punya akun? <Link to="/register" className="login-signup-link">Daftar Sekarang</Link>
        </p>
      </div>
    </div>
  );
};
export default Login;