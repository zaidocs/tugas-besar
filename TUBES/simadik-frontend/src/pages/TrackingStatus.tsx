import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/tracking-status.css';
 
interface TrackResult {
  tracking_code: string; category: string; status: string; content: string;
  response_text?: string; response_date?: string; created_at: string;
}

interface UserReport {
  id: number;
  tracking_code: string;
  category: string;
  status: string;
  created_at: string;
}
 
const statusConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  pending:  { label: 'Menunggu Verifikasi', color: '#b45309', bg: '#fef3c7', icon: '⏳' },
  verified: { label: 'Terverifikasi',       color: '#1a8a6a', bg: '#e8f7f1', icon: '✅' },
  process:  { label: 'Sedang Diproses',     color: '#1d4ed8', bg: '#eff6ff', icon: '🔄' },
  done:     { label: 'Selesai',             color: '#15803d', bg: '#dcfce7', icon: '🎉' },
  rejected: { label: 'Ditolak',            color: '#b91c1c', bg: '#fee2e2', icon: '❌' },
};
 
const TrackingStatus: React.FC = () => {
  const { user } = useAuth();
  const [trackingCode, setTrackingCode] = useState('');
  const [results, setResults] = useState<TrackResult[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [myReports, setMyReports] = useState<UserReport[]>([]);
  const location = useLocation();
  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('code');
    if (code) { setTrackingCode(code); fetchTracking(code); }
  }, [location]);

  useEffect(() => {
    const fetchMyReports = async () => {
      if (!user?.id) return;
      try {
        const res = await api.get(`/get_user_reports.php?user_id=${user.id}`);
        setMyReports(res.data);
      } catch (err) { console.error(err); }
    };
    fetchMyReports();
  }, [user?.id]);
 
  const fetchTracking = async (code: string) => {
    setError(''); setLoading(true); setResults([]);
    try {
      const res = await api.get(`/track_report.php?tracking_code=${code}`);
      setResults(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Laporan tidak ditemukan.');
    } finally { setLoading(false); }
  };
 
  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingCode.trim()) fetchTracking(trackingCode);
  };
 
  const st = results[0] ? (statusConfig[results[0].status] ?? { label: results[0].status, color: '#555', bg: '#f5f5f5', icon: '📋' }) : null;
  const progressOrder = ['pending', 'verified', 'process', 'done'];
 
  return (
    <div className="tracking-container">
 
      {/* NAVBAR */}
      <nav className="tracking-nav">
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
        <h1 className="hero-title">Pantau Status Laporan</h1>
        <p className="hero-subtitle">
          Masukkan kode tracking untuk melihat perkembangan laporan Anda
        </p>
        <form onSubmit={handleTrack} className="search-form">
          <input
            placeholder="Contoh: SDK-AB12CD"
            value={trackingCode}
            onChange={e => setTrackingCode(e.target.value.toUpperCase())}
            className="search-input"
          />
          <button type="submit" disabled={loading} className="search-button">
            {loading ? 'Mencari...' : '🔍 Cari'}
          </button>
        </form>
      </div>
 
      {/* CONTENT — flex: 1 pushes footer down */}
      <div className="main-content">
        <div className="content-inner">
 
          {error && (
            <div className="error-card">
              <span className="error-icon">🔍</span>
              <div>
                <p className="error-title">Laporan tidak ditemukan</p>
                <p className="error-text">Pastikan kode tracking benar. Format: SDK-XXXXXX</p>
              </div>
            </div>
          )}
 
          {results.length > 0 && st && (
            <div className="result-card">
              {/* Header */}
              <div className="result-header">
                <div>
                  <p className="label-small">Kode Tracking</p>
                  <p className="tracking-code">{results[0].tracking_code}</p>
                </div>
                <span className="status-badge" style={{ background: st.bg, color: st.color }}>
                  {st.icon} {st.label}
                </span>
              </div>
 
              {/* Progress */}
              <div className="progress-bar">
                {progressOrder.map((step, i) => {
                  const currentIdx = progressOrder.indexOf(results[0].status);
                  const isDone = i <= currentIdx && results[0].status !== 'rejected';
                  return (
                    <React.Fragment key={step}>
                      <div className="progress-step" style={{
                        background: isDone ? '#1a8a6a' : '#d4ede4',
                        border: `2px solid ${isDone ? '#1a8a6a' : '#d4ede4'}`,
                      }}>
                        {isDone ? '✓' : ''}
                      </div>
                      {i < 3 && (
                        <div className="progress-line" style={{
                          background: i < currentIdx && results[0].status !== 'rejected' ? '#1a8a6a' : '#d4ede4',
                        }} />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
              <div className="progress-labels">
                {['Menunggu', 'Terverifikasi', 'Diproses', 'Selesai'].map(l => (
                  <span key={l} className="progress-label-text">{l}</span>
                ))}
              </div>
 
              {/* Detail */}
              <div className="detail-grid">
                <div className="detail-item">
                  <p className="detail-label">Kategori</p>
                  <p className="detail-value">{results[0].category}</p>
                </div>
                <div className="detail-item">
                  <p className="detail-label">Tanggal Lapor</p>
                  <p className="detail-value">
                    {new Date(results[0].created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
              </div>
 
              <div className="content-box">
                <p className="detail-label" style={{ marginBottom: '6px' }}>Isi Laporan</p>
                <p className="response-text" style={{ fontSize: '13px', color: '#555' }}>{results[0].content}</p>
              </div>
 
              {results.some(r => r.response_text) && (
                <div className="response-section">
                  <h4 className="response-title">💬 Tanggapan Petugas</h4>
                  {results.filter(r => r.response_text).map((res, i) => (
                    <div key={i} className="response-card">
                      <p className="response-text">{res.response_text}</p>
                      <small className="response-date">{new Date(res.response_date!).toLocaleString('id-ID')}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
 
          {!loading && results.length === 0 && !error && myReports.length > 0 && (
            <div className="my-reports-section">
              <h2 className="section-title">Riwayat Laporan Saya</h2>
              <div className="my-reports-list">
                {myReports.map((r) => {
                  const sc = statusConfig[r.status] ?? { label: r.status, color: '#555', bg: '#f5f5f5', icon: '📋' };
                  return (
                    <button
                      key={r.id}
                      onClick={() => { setTrackingCode(r.tracking_code); fetchTracking(r.tracking_code); }}
                      className="my-report-item"
                    >
                      <div className="my-report-info">
                        <p className="my-report-category">{r.category}</p>
                        <p className="my-report-meta">{r.tracking_code} · {new Date(r.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                      </div>
                      <span className="my-report-status" style={{ color: sc.color, background: sc.bg }}>
                        {sc.icon} {sc.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!loading && results.length === 0 && !error && myReports.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <p className="empty-title">Belum ada laporan dicari</p>
              <small className="empty-sub">Masukkan kode tracking di atas untuk melihat status laporan</small>
            </div>
          )}
        </div>
      </div>
 
      {/* FOOTER — always at bottom */}
      <footer className="footer">
        © 2025 SIMADIK – D4 Sistem Informasi Kota Cerdas · Telkom University
      </footer>
    </div>
  );
};
 
export default TrackingStatus;