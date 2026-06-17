import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/register.css';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', gender: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    if (formData.password !== formData.confirmPassword) { setError('Password tidak cocok.'); return; }
    setLoading(true);
    try {
      await api.post('/register.php', { name: formData.name, email: formData.email, gender: formData.gender, password: formData.password });
      alert('Registrasi berhasil! Silakan login.');
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registrasi gagal.');
    } finally { setLoading(false); }
  };

  return (
    <div className="register-container">
      <div className="register-card">

        <div className="register-header">
          <img src={logoSimadik} alt="SIMADIK" className="register-logo" />
          <p className="register-brand">SMART GOVERNANCE</p>
          <p className="register-tagline">Layanan Pengaduan Pendidikan Kota Bengkulu</p>
        </div>

        <h2 className="register-title">Daftar</h2>

        {error && <div className="register-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {[
            { label: 'Nama Lengkap', name: 'name', type: 'text', placeholder: 'Nama lengkap' },
            { label: 'Email', name: 'email', type: 'email', placeholder: 'Masukkan email' },
          ].map(f => (
            <div key={f.name} className="register-form-group">
              <label className="register-label">{f.label}</label>
              <input type={f.type} name={f.name} placeholder={f.placeholder}
                value={formData[f.name as keyof typeof formData] as string}
                onChange={handleChange} required className="register-input" />
            </div>
          ))}

          <div className="register-form-group">
            <label className="register-label">Jenis Kelamin</label>
            <select name="gender" value={formData.gender} onChange={handleChange} required className="register-input">
              <option value="">Pilih jenis kelamin</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          {[
            { label: 'Password', name: 'password', placeholder: 'Buat password' },
            { label: 'Konfirmasi Password', name: 'confirmPassword', placeholder: 'Konfirmasi password' },
          ].map(f => (
            <div key={f.name} className="register-form-group">
              <label className="register-label">{f.label}</label>
              <input type="password" name={f.name} placeholder={f.placeholder}
                value={formData[f.name as keyof typeof formData] as string}
                onChange={handleChange} required className="register-input" />
            </div>
          ))}

          <button type="submit" disabled={loading} className="register-button">
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="register-footer">
          Sudah punya akun? <Link to="/login" className="register-login-link">Login</Link>
        </p>
      </div>
    </div>
  );
};
export default Register;