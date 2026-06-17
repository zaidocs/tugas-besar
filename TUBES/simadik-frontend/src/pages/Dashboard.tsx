import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/dashboard.css';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [trackingCode, setTrackingCode] = useState('');
  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const handleLogout = () => { logout(); navigate('/login'); };
  const handleTrack = () => { if (trackingCode.trim()) navigate(`/tracking?code=${trackingCode}`); };

  return (
    <div className="dashboard-container">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="navbar-content">
          <div className="navbar-brand">
            <img src={logoSimadik} alt="SIMADIK" className="navbar-logo" />
            <span className="navbar-title">SIMADIK</span>
          </div>
          <div className="navbar-links">
            <Link to="/dashboard" className="nav-link">Beranda</Link>
            <Link to="/tracking" className="nav-link">Tracking</Link>
            <Link to="/edukasi" className="nav-link">Edukasi</Link>
          </div>
          <div className="navbar-user">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user?.name}</span>
            <button onClick={handleLogout} className="logout-button">Logout</button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div className="hero-section">
        <h1 className="hero-title">Selamat datang di SIMADIK</h1>
        <p className="hero-subtitle">Sistem Pengaduan Pendidikan Kota Bengkulu — Aman, Cepat, dan Transparan</p>
        <div className="search-container">
          <input placeholder="Masukkan kode tracking laporan..." value={trackingCode}
            onChange={e => setTrackingCode(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleTrack()}
            className="search-input" />
          <button onClick={handleTrack} className="search-button">🔍 Cari</button>
        </div>
      </div>

      {/* LAYANAN */}
      <div className="services-section">
        <h2 className="section-title">Layanan Utama SIMADIK</h2>
        <div className="services-grid">
          {[
            { to: '/buat-laporan', icon: '📝', title: 'Buat Laporan', desc: 'Laporkan kejadian di sekolah dengan mudah dan aman' },
            { to: '/tracking', icon: '📍', title: 'Tracking Status', desc: 'Pantau perkembangan laporan Anda secara transparan' },
            { to: '/livechat', icon: '💬', title: 'Live Chat', desc: 'Konsultasi langsung dengan petugas kami' },
            { to: '/edukasi', icon: '📚', title: 'Edukasi', desc: 'Pelajari sistem dan layanan pengaduan pendidikan' },
          ].map(c => (
            <Link key={c.to} to={c.to} className="service-card">
              <div className="service-icon">{c.icon}</div>
              <h3 className="service-title">{c.title}</h3>
              <p className="service-desc">{c.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* CARA LAPORAN */}
      <div className="how-it-works">
        <h2 className="section-title">Cara Membuat Laporan</h2>
        <div className="steps-container">
          {[
            { n: 1, title: 'Klik "Buat Laporan"', desc: 'Pilih kategori kejadian yang ingin dilaporkan' },
            { n: 2, title: 'Isi formulir laporan', desc: 'Jelaskan kronologi kejadian secara detail' },
            { n: 3, title: 'Simpan kode tracking', desc: 'Gunakan kode ini untuk memantau status laporan' },
            { n: 4, title: 'Tunggu tindak lanjut', desc: 'Petugas akan memproses dan memberikan tanggapan' },
          ].map((s) => (
            <div key={s.n} className="step-item">
              <div className="step-number">{s.n}</div>
              <div>
                <h4 className="step-title">{s.title}</h4>
                <p className="step-desc">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PENGGUNA */}
      <div className="users-section">
        <h2 className="section-title">Pengguna Sistem SIMADIK</h2>
        <div className="users-grid">
          {[['🧑‍🎓','Siswa'],['👨‍👩‍👧','Orang Tua'],['👨‍🏫','Guru'],['🏢','Admin Dinas']].map(([icon, label]) => (
            <div key={label} className="user-card">
              {icon}<br /><strong>{label}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="cta-section">
        <div className="cta-content">
          <div>
            <h2 className="cta-title">Ada yang ingin dilaporkan?</h2>
            <p className="cta-subtitle">Aman · Anonim · Transparan</p>
          </div>
          <Link to="/buat-laporan" className="cta-button">
            Buat Laporan Sekarang
          </Link>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="dashboard-footer">
        © 2025 SIMADIK – D4 Sistem Informasi Kota Cerdas · Telkom University
      </footer>
    </div>
  );
};
export default Dashboard;