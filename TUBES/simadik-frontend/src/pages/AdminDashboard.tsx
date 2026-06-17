import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/admin-dashboard.css';

interface Report {
  id: number; tracking_code: string; category: string; school: string;
  status: string; priority: string; content: string; is_anonymous: boolean; created_at: string;
}

interface ChatUser {
  id: number; name: string; email: string;
  last_message: string; last_time: string; unread_count: number;
}

interface ChatMessage {
  id: number; sender: 'user' | 'admin'; message: string; created_at: string;
}

const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
  pending:  { label: 'Menunggu',      color: '#92400e', bg: '#fef3c7' },
  verified: { label: 'Terverifikasi', color: '#1e40af', bg: '#dbeafe' },
  process:  { label: 'Diproses',      color: '#3730a3', bg: '#e0e7ff' },
  done:     { label: 'Selesai',       color: '#065f46', bg: '#d1fae5' },
  rejected: { label: 'Ditolak',       color: '#991b1b', bg: '#fee2e2' },
};

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'livechat'>('dashboard');

  // Reports state
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, process: 0, done: 0 });
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [updateStatus, setUpdateStatus] = useState('');
  const [responseText, setResponseText] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Live chat state
  const [chatUsers, setChatUsers] = useState<ChatUser[]>([]);
  const [selectedChatUser, setSelectedChatUser] = useState<ChatUser | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const chatBottomRef = React.useRef<HTMLDivElement>(null);

  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'AD';

  // ====== REPORTS ======
  const fetchReports = async () => {
    try {
      const res = await api.get('/get_reports.php');
      setReports(res.data); setFilteredReports(res.data);
      const d = res.data;
      setStats({
        total: d.length,
        pending: d.filter((r: Report) => r.status === 'pending').length,
        process: d.filter((r: Report) => r.status === 'process' || r.status === 'verified').length,
        done: d.filter((r: Report) => r.status === 'done').length
      });
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchReports(); }, []);

  useEffect(() => {
    setFilteredReports(reports.filter(r =>
      (!filterStatus || r.status === filterStatus) &&
      (!filterCategory || r.category === filterCategory) &&
      (!filterPriority || r.priority === filterPriority) &&
      (!searchTerm || r.tracking_code.toLowerCase().includes(searchTerm.toLowerCase()))
    ));
  }, [filterStatus, filterCategory, filterPriority, searchTerm, reports]);

  const handleSubmitResponse = async () => {
    if (!selectedReport || !responseText.trim()) { alert('Tulis tanggapan terlebih dahulu'); return; }
    try {
      await api.post('/update_report_status.php', {
        report_id: selectedReport.id,
        status: updateStatus,
        response_text: responseText,
        admin_id: user?.id
      });
      alert('Tanggapan berhasil dikirim!');
      setShowModal(false);
      fetchReports();
    } catch { alert('Gagal mengupdate laporan.'); }
  };

  // ====== LIVE CHAT ======
  const fetchChatUsers = async () => {
    if (!user?.id) return;
    try {
      const res = await api.get(`/list_partners.php?user_id=${user.id}`);
      setChatUsers(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchChatMessages = async (userId: number) => {
    if (!user?.id) return;
    try {
      const res = await api.get(`/get_chat.php?sender_id=${userId}&receiver_id=${user.id}`);
      // Map response to match ChatMessage interface
      const mappedMessages = res.data.map((msg: any) => ({
        id: msg.id,
        sender: msg.sender_id == user.id ? 'admin' : 'user',
        message: msg.message,
        created_at: msg.created_at
      }));
      setChatMessages(mappedMessages);
      await api.post('/read_chat.php', { sender_id: userId, receiver_id: user.id });
      fetchChatUsers();
    } catch (err) { console.error(err); }
  };

  const handleSelectChatUser = (chatUser: ChatUser) => {
    setSelectedChatUser(chatUser);
    fetchChatMessages(chatUser.id);
  };

  const handleSendAdminMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !selectedChatUser || !user?.id) return;
    try {
      await api.post('/post_chat.php', { 
        sender_id: user.id, 
        receiver_id: selectedChatUser.id, 
        message: chatInput 
      });
      setChatInput('');
      fetchChatMessages(selectedChatUser.id);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (activeMenu === 'livechat') {
      fetchChatUsers();
      const interval = setInterval(() => {
        fetchChatUsers();
        if (selectedChatUser) fetchChatMessages(selectedChatUser.id);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [activeMenu, selectedChatUser]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const totalUnread = chatUsers.reduce((acc, u) => acc + (u.unread_count || 0), 0);

  const statCards = [
    { label: 'Total Laporan', value: stats.total, color: '#1a8a6a' },
    { label: 'Menunggu Verifikasi', value: stats.pending, color: '#b45309' },
    { label: 'Sedang Diproses', value: stats.process, color: '#1d4ed8' },
    { label: 'Selesai', value: stats.done, color: '#15803d' },
  ];

  return (
    <div className="admin-container">

      {/* NAVBAR */}
      <nav className="admin-navbar">
        <div className="admin-navbar-content">
          <div className="admin-navbar-brand">
            <img src={logoSimadik} alt="SIMADIK" className="admin-navbar-logo" />
            <span className="admin-navbar-title">SIMADIK – Admin</span>
          </div>
          <div className="admin-navbar-user">
            <div className="admin-user-avatar">{initials}</div>
            <div className="admin-user-info">
              <p className="admin-user-name">{user?.name}</p>
              <p className="admin-user-email">{user?.email}</p>
            </div>
            <button onClick={() => { logout(); navigate('/login'); }} className="admin-logout-button">Logout</button>
          </div>
        </div>
      </nav>

      <div className="admin-main-layout">

        {/* SIDEBAR */}
        <aside className="admin-sidebar">
          <p className="sidebar-title">Menu Admin</p>

          <div onClick={() => setActiveMenu('dashboard')}
            className={`sidebar-menu-item ${activeMenu === 'dashboard' ? 'active' : ''}`}>
            📊 Dashboard
          </div>

          <div onClick={() => setActiveMenu('livechat')}
            className={`sidebar-menu-item ${activeMenu === 'livechat' ? 'active' : ''}`}>
            <span>💬 Live Chat</span>
            {totalUnread > 0 && (
              <span className={`unread-badge ${activeMenu === 'livechat' ? 'unread-badge-active' : 'unread-badge-inactive'}`}>
                {totalUnread}
              </span>
            )}
          </div>

          <div className="sidebar-menu-item">👥 Management Akun</div>
          <div className="sidebar-menu-item">⚙️ Pengaturan</div>
        </aside>

        {/* MAIN */}
        <main className="admin-main-content">

          {/* ============ DASHBOARD TAB ============ */}
          {activeMenu === 'dashboard' && (
            <>
              {/* STATS */}
              <div className="stats-grid">
                {statCards.map(s => (
                  <div key={s.label} className="stat-card">
                    <p className="stat-label">{s.label}</p>
                    <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* FILTER */}
              <div className="filter-container">
                <div className="filter-group">
                  <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="admin-input filter-select">
                    <option value="">Semua Status</option>
                    <option value="pending">Menunggu</option>
                    <option value="verified">Terverifikasi</option>
                    <option value="process">Diproses</option>
                    <option value="done">Selesai</option>
                    <option value="rejected">Ditolak</option>
                  </select>

                  <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="admin-input filter-select">
                    <option value="">Semua Kategori</option>
                    <option value="Perundungan / Bullying">Bullying</option>
                    <option value="Pungutan Liar (Pungli)">Pungli</option>
                    <option value="Pelecehan Seksual">Pelecehan</option>
                    <option value="Kekerasan">Kekerasan</option>
                    <option value="Fasilitas Sekolah">Fasilitas</option>
                  </select>

                  <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="admin-input filter-select">
                    <option value="">Semua Prioritas</option>
                    <option value="high">Tinggi</option>
                    <option value="medium">Sedang</option>
                    <option value="low">Rendah</option>
                  </select>

                  <input type="text" placeholder="Cari kode laporan..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="admin-input filter-search" />
                </div>
              </div>

              {/* TABLE */}
              <div className="table-container">
                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        {['Kode','Kategori','Sekolah','Tanggal','Prioritas','Status','Aksi'].map(h => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredReports.length === 0 ? (
                        <tr><td colSpan={7} style={{ textAlign: 'center', color: '#999' }}>Tidak ada data laporan.</td></tr>
                      ) : filteredReports.map(report => {
                        const sc = statusConfig[report.status] ?? { label: report.status, color: '#555', bg: '#f5f5f5' };
                        const prColor: Record<string, string> = { high: '#dc2626', medium: '#b45309', low: '#15803d' };
                        return (
                          <tr key={report.id}>
                            <td><strong>{report.tracking_code}</strong></td>
                            <td>{report.category}</td>
                            <td>{report.school}</td>
                            <td>{new Date(report.created_at).toLocaleDateString('id-ID')}</td>
                            <td style={{ fontWeight: 500, color: prColor[report.priority] || '#555' }}>{report.priority}</td>
                            <td>
                              <span className="status-badge" style={{ background: sc.bg, color: sc.color }}>{sc.label}</span>
                            </td>
                            <td>
                              <button onClick={() => { setSelectedReport(report); setUpdateStatus(report.status); setResponseText(''); setShowModal(true); }}
                                className="admin-action-button">Respon</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ============ LIVE CHAT TAB ============ */}
          {activeMenu === 'livechat' && (
            <div className="chat-layout">

              {/* LIST USER */}
              <div className="chat-user-list">
                <div className="chat-list-header">
                  Percakapan ({chatUsers.length})
                </div>
                <div className="chat-list-content">
                  {chatUsers.length === 0 ? (
                    <p style={{ padding: '16px', fontSize: '12px', color: '#999', textAlign: 'center' }}>Belum ada percakapan</p>
                  ) : chatUsers.map(cu => (
                    <div key={cu.id} onClick={() => handleSelectChatUser(cu)}
                      className={`chat-user-item ${selectedChatUser?.id === cu.id ? 'selected' : ''}`}>
                      <div className="chat-user-info-top">
                        <span className="chat-user-name">{cu.name}</span>
                        {cu.unread_count > 0 && (
                          <span className="unread-badge unread-badge-inactive">{cu.unread_count}</span>
                        )}
                      </div>
                      <p className="chat-user-last-msg">{cu.last_message}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* CHAT WINDOW */}
              <div className="chat-window">
                {!selectedChatUser ? (
                  <div className="chat-empty-state">
                    Pilih percakapan untuk mulai membalas
                  </div>
                ) : (
                  <>
                    <div className="chat-header">
                      <p className="chat-header-name">{selectedChatUser.name}</p>
                      <p className="chat-header-email">{selectedChatUser.email}</p>
                    </div>
                    <div className="chat-messages">
                      {chatMessages.map(msg => (
                        <div key={msg.id} className={`message-wrapper ${msg.sender === 'admin' ? 'admin' : 'user'}`}>
                          <div>
                            <div className={`message-bubble ${msg.sender === 'admin' ? 'admin' : 'user'}`}>
                              {msg.message}
                            </div>
                            <div className={`message-time ${msg.sender === 'admin' ? 'admin' : ''}`}>
                              {new Date(msg.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                        </div>
                      ))}
                      <div ref={chatBottomRef} />
                    </div>
                    <form onSubmit={handleSendAdminMessage} className="chat-footer">
                      <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Balas pesan..."
                        className="chat-input" />
                      <button type="submit" disabled={!chatInput.trim()} className="chat-send-button">
                        Kirim
                      </button>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODAL DETAIL LAPORAN */}
      {showModal && selectedReport && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Detail Laporan</h2>
              <span onClick={() => setShowModal(false)} className="modal-close">&times;</span>
            </div>

            {[
              ['Kode Laporan', selectedReport.tracking_code],
              ['Kategori', selectedReport.category],
              ['Sekolah', selectedReport.school],
              ['Tanggal', new Date(selectedReport.created_at).toLocaleString('id-ID')],
              ['Pelapor', selectedReport.is_anonymous ? 'Anonim' : 'User'],
            ].map(([label, value]) => (
              <div key={label} className="detail-row">
                <span className="detail-label">{label}</span>
                <span className="detail-value">{value}</span>
              </div>
            ))}

            <div className="report-content-box">
              <p className="report-content-label">Isi Laporan</p>
              <p className="report-content-text">{selectedReport.content}</p>
            </div>

            <div className="modal-form-group">
              <label className="modal-label">Status Laporan</label>
              <select value={updateStatus} onChange={e => setUpdateStatus(e.target.value)} className="admin-input">
                <option value="pending">Menunggu Verifikasi</option>
                <option value="verified">Terverifikasi</option>
                <option value="process">Diproses</option>
                <option value="done">Selesai</option>
                <option value="rejected">Ditolak</option>
              </select>
            </div>

            <div className="modal-form-group">
              <label className="modal-label">Tanggapan / Catatan</label>
              <textarea placeholder="Tulis tanggapan untuk laporan ini..." value={responseText} onChange={e => setResponseText(e.target.value)}
                className="admin-input modal-textarea" />
            </div>

            <div className="modal-footer">
              <button onClick={() => setShowModal(false)} className="modal-cancel-button">Batal</button>
              <button onClick={handleSubmitResponse} className="modal-save-button">Simpan & Kirim</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AdminDashboard;