import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/edukasi.css';


const Edukasi: React.FC = () => {
  const { user, logout } = useAuth();
  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const handleLogout = () => { logout(); };

  return (
    <div className="edukasi-container">

      {/* NAVBAR */}
      <nav className="edukasi-nav">
        <div className="nav-inner">
          <div className="nav-left">
            <img src={logoSimadik} alt="SIMADIK" className="nav-logo" />
            <span className="nav-brand">SIMADIK</span>
          </div>
          <div className="nav-center">
            <Link to="/dashboard" className="nav-link">Beranda</Link>
            <Link to="/tracking" className="nav-link">Tracking</Link>
            <Link to="/edukasi" className="nav-link">Edukasi</Link>
          </div>
          <div className="nav-right">
            <div className="user-avatar">{initials}</div>
            <span className="user-name">{user?.name}</span>
            <Link to="/login" onClick={handleLogout} className="logout-link">Logout</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <div className="hero-section">
        <h1 className="hero-title">Edukasi & Informasi SIMADIK</h1>
        <p className="hero-text">
          Pelajari bagaimana SIMADIK membantu menciptakan lingkungan pendidikan yang aman, transparan, dan responsif terhadap pengaduan.
        </p>
      </div>

      {/* FEATURES */}
      <div className="section-padding">
        <div className="section-header">
          <h2 className="section-title">Mengapa Pengaduan Itu Penting?</h2>
          <p className="section-subtitle">Setiap suara berarti untuk lingkungan sekolah yang lebih baik</p>
        </div>
        <div className="feature-grid">
          {[
            { title: '🛡️ Lindungi Diri & Sesama', desc: 'Melaporkan kejadian bullying, kekerasan, atau pelecehan membantu melindungi diri sendiri dan teman-teman lain dari hal serupa di masa depan.' },
            { title: '🔒 Kerahasiaan Terjamin', desc: 'Sistem SIMADIK menyediakan opsi laporan anonim. Identitas pelapor akan dirahasiakan sepenuhnya dari pihak manapun.' },
            { title: '⚡ Respons Cepat & Tepat', desc: 'Setiap laporan akan diverifikasi dan ditindaklanjuti oleh petugas yang berwenang dengan prosedur yang jelas dan terstruktur.' },
            { title: '📊 Transparansi Proses', desc: 'Anda dapat memantau status laporan secara real-time menggunakan kode tracking yang diberikan setelah melapor.' },
          ].map(f => (
            <div key={f.title} className="feature-card">
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-text">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* KATEGORI LAPORAN */}
      <div className="category-section">
        <div className="section-header">
          <h2 className="section-title">Jenis Laporan yang Dapat Disampaikan</h2>
          <p className="section-subtitle">SIMADIK menerima berbagai jenis pengaduan terkait pendidikan</p>
        </div>
        <div className="category-grid">
          {[
            { icon: '😢', title: 'Perundungan / Bullying', desc: 'Tindakan intimidasi, ejekan, atau kekerasan verbal/fisik antar siswa' },
            { icon: '💰', title: 'Pungutan Liar', desc: 'Pungutan biaya di luar ketentuan resmi sekolah' },
            { icon: '⚠️', title: 'Pelecehan Seksual', desc: 'Tindakan pelecehan dalam bentuk apapun di lingkungan sekolah' },
            { icon: '👊', title: 'Kekerasan', desc: 'Tindakan kekerasan fisik oleh siapapun di sekolah' },
            { icon: '🏫', title: 'Fasilitas Sekolah', desc: 'Kerusakan atau ketidaklayakan fasilitas pendidikan' },
          ].map(c => (
            <div key={c.title} className="category-card">
              <div className="category-icon">{c.icon}</div>
              <h4 className="category-title">{c.title}</h4>
              <p className="category-text">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ALUR PROSES */}
      <div className="section-padding">
        <div className="section-header">
          <h2 className="section-title">Alur Penanganan Laporan</h2>
          <p className="section-subtitle">Proses dari laporan masuk hingga selesai ditangani</p>
        </div>
        <div className="alur-card">
          {[
            { status: 'Menunggu Verifikasi', desc: 'Laporan diterima sistem dan menunggu diperiksa petugas', color: '#b45309', bg: '#fef3c7' },
            { status: 'Terverifikasi', desc: 'Petugas memastikan kelengkapan dan validitas laporan', color: '#1e40af', bg: '#dbeafe' },
            { status: 'Sedang Diproses', desc: 'Tim terkait menindaklanjuti dan menyelidiki laporan', color: '#3730a3', bg: '#e0e7ff' },
            { status: 'Selesai', desc: 'Laporan ditindaklanjuti dan diberikan tanggapan resmi', color: '#15803d', bg: '#dcfce7' },
          ].map((s, i, arr) => (
            <div key={s.status} className={`alur-item ${i < arr.length - 1 ? 'alur-item-border' : ''}`}>
              <span className="alur-badge" style={{ background: s.bg, color: s.color }}>{s.status}</span>
              <p className="alur-text">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="cta-section">
        <h2 className="cta-title">Punya hal yang ingin dilaporkan?</h2>
        <p className="cta-text">Suara Anda penting untuk lingkungan pendidikan yang lebih baik</p>
        <Link to="/buat-laporan" className="cta-button">
          Buat Laporan Sekarang
        </Link>
      </div>

      {/* FOOTER */}
      <footer className="footer">
        © 2025 SIMADIK – D4 Sistem Informasi Kota Cerdas · Telkom University
      </footer>
    </div>
  );
};

export default Edukasi;