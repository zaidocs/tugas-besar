import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/forgot-password.css';

const ForgotPassword: React.FC = () => {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/check_email.php', { email });
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Email tidak ditemukan.');
    } finally { setLoading(false); }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) { setError('Password tidak cocok.'); return; }
    if (newPassword.length < 6) { setError('Password minimal 6 karakter.'); return; }
    setLoading(true);
    try {
      await api.post('/reset_password.php', { email, new_password: newPassword });
      setSuccess('Password berhasil diubah! Mengarahkan ke login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengubah password.');
    } finally { setLoading(false); }
  };

  return (
    <div className="forgot-container">
      <div className="forgot-card">

        <div className="forgot-header">
          <img src={logoSimadik} alt="SIMADIK" className="forgot-logo" />
          <p className="forgot-brand">SMART GOVERNANCE</p>
          <p className="forgot-tagline">Layanan Pengaduan Pendidikan Kota Bengkulu</p>
        </div>

        <h2 className="forgot-title">
          {step === 1 ? 'Lupa Password' : 'Buat Password Baru'}
        </h2>
        <p className="forgot-subtitle">
          {step === 1 ? 'Masukkan email akun Anda' : `Untuk akun ${email}`}
        </p>

        {error && <div className="forgot-error">{error}</div>}
        {success && <div className="forgot-success">{success}</div>}

        {step === 1 ? (
          <form onSubmit={handleCheckEmail}>
            <div className="forgot-form-group mb-16">
              <label className="forgot-label">Email</label>
              <input type="email" placeholder="Masukkan email terdaftar" value={email}
                onChange={e => setEmail(e.target.value)} required className="forgot-input" />
            </div>
            <button type="submit" disabled={loading} className="forgot-button">
              {loading ? 'Memeriksa...' : 'Lanjutkan'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="forgot-form-group">
              <label className="forgot-label">Password Baru</label>
              <input type="password" placeholder="Minimal 6 karakter" value={newPassword}
                onChange={e => setNewPassword(e.target.value)} required className="forgot-input" />
            </div>
            <div className="forgot-form-group mb-16">
              <label className="forgot-label">Konfirmasi Password</label>
              <input type="password" placeholder="Ulangi password baru" value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)} required className="forgot-input" />
            </div>
            <button type="submit" disabled={loading} className="forgot-button">
              {loading ? 'Menyimpan...' : 'Ubah Password'}
            </button>
          </form>
        )}

        <p className="forgot-footer">
          <Link to="/login" className="forgot-back-link">← Kembali ke Login</Link>
        </p>
      </div>
    </div>
  );
};
export default ForgotPassword;