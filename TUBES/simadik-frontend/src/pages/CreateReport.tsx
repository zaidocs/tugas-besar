import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/create-report.css';

const CreateReport: React.FC = () => {
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({ category: '', content: '', school: '', is_anonymous: false });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as any;
    setFormData({ ...formData, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg','image/jpg','image/png','image/webp'].includes(file.type)) { setError('Format tidak didukung. Gunakan JPG, PNG, WEBP.'); return; }
    if (file.size > 5 * 1024 * 1024) { setError('Ukuran file maksimal 5MB.'); return; }
    setError(''); setPhoto(file); setPhotoPreview(URL.createObjectURL(file));
  };

  const handleRemovePhoto = () => {
    setPhoto(null); setPhotoPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
    try {
      const data = new FormData();
      data.append('category', formData.category);
      data.append('content', formData.content);
      data.append('school', formData.school);
      data.append('is_anonymous', String(formData.is_anonymous));
      if (user?.id) data.append('user_id', String(user.id));
      if (photo) data.append('photo', photo);
      const res = await api.post('/create_report.php', data, { headers: { 'Content-Type': 'multipart/form-data' } });
      setSuccess(res.data.tracking_code);
      setFormData({ category: '', content: '', school: '', is_anonymous: false });
      setPhoto(null); setPhotoPreview(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mengirim laporan.');
    } finally { setLoading(false); }
  };

  return (
    <div className="create-report-container">

      {/* NAVBAR */}
      <nav className="create-report-nav">
        <div className="nav-inner">
          <div className="nav-left">
            <img src={logoSimadik} alt="SIMADIK" className="nav-logo" />
            <span className="nav-brand">SIMADIK</span>
          </div>
          <div className="nav-right">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user?.name}</span>
            <Link to="/dashboard" className="home-link">← Beranda</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div className="hero-section">
        <h1 className="hero-title">Buat Laporan Pengaduan</h1>
        <p className="hero-subtitle">Sampaikan kejadian dengan jelas agar dapat segera ditindaklanjuti</p>
      </div>

      {/* CONTENT */}
      <div className="content-container">

        {/* INFO */}
        <div className="info-box">
          <span className="info-icon">💡</span>
          <div>
            <p className="info-title">Tips mengisi laporan yang baik</p>
            <p className="info-text">Jelaskan waktu, tempat, pelaku, dan kronologi kejadian. Foto bukti akan memperkuat laporan Anda.</p>
          </div>
        </div>

        <div className="form-card">
          {success && (
            <div className="success-box">
              <span className="success-icon">✅</span>
              <div>
                <p className="success-title">Laporan berhasil dikirim!</p>
                <p className="success-code">{success}</p>
                <p className="success-help">Simpan kode ini untuk memantau status laporan Anda</p>
              </div>
            </div>
          )}
          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Kategori Laporan <span className="required-star">*</span></label>
              <select name="category" value={formData.category} onChange={handleChange} required className="form-input">
                <option value="">-- Pilih Kategori --</option>
                <option value="Perundungan / Bullying">Perundungan / Bullying</option>
                <option value="Pungutan Liar (Pungli)">Pungutan Liar (Pungli)</option>
                <option value="Pelecehan Seksual">Pelecehan Seksual</option>
                <option value="Kekerasan">Kekerasan</option>
                <option value="Fasilitas Sekolah">Fasilitas Sekolah</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Kronologi Kejadian <span className="required-star">*</span></label>
              <textarea name="content" rows={5} placeholder="Jelaskan secara detail: kapan, di mana, siapa yang terlibat..."
                value={formData.content} onChange={handleChange} required className="form-input form-textarea" />
            </div>

            <div className="form-group">
              <label className="form-label">Nama Sekolah / Lokasi <span className="required-star">*</span></label>
              <input type="text" name="school" placeholder="Contoh: SDN 01 Bengkulu"
                value={formData.school} onChange={handleChange} required className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Foto Bukti <span style={{ fontSize: '12px', color: '#999', fontWeight: 400 }}>(opsional)</span></label>
              {!photoPreview ? (
                <div onClick={() => fileInputRef.current?.click()} className="upload-box">
                  <span className="upload-icon">📷</span>
                  <p className="upload-title">Klik untuk upload foto bukti</p>
                  <p className="upload-help">JPG, PNG, WEBP · Maksimal 5MB</p>
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: 'none' }} />
                </div>
              ) : (
                <div className="photo-preview-box">
                  <img src={photoPreview} alt="Preview" className="preview-image" />
                  <div style={{ flex: 1 }}>
                    <p className="photo-name">📎 {photo?.name}</p>
                    <p className="photo-size">{photo ? (photo.size / 1024).toFixed(0) + ' KB' : ''}</p>
                    <button type="button" onClick={handleRemovePhoto} className="remove-photo-btn">🗑 Hapus foto</button>
                  </div>
                </div>
              )}
            </div>

            <div className="anon-box">
              <input type="checkbox" name="is_anonymous" id="anonim" checked={formData.is_anonymous} onChange={handleChange} className="anon-checkbox" />
              <label htmlFor="anonim" style={{ cursor: 'pointer' }}>
                <span className="anon-label-title">Laporkan sebagai Anonim</span>
                <span className="anon-label-sub">Identitas Anda akan dirahasiakan sepenuhnya</span>
              </label>
            </div>

            <button type="submit" disabled={loading} className="submit-btn">
              {loading ? 'Mengirim...' : '📤 Kirim Laporan'}
            </button>
          </form>
        </div>
      </div>

      <footer className="footer">
        © 2025 SIMADIK – D4 Sistem Informasi Kota Cerdas · Telkom University
      </footer>
    </div>
  );
};
export default CreateReport;