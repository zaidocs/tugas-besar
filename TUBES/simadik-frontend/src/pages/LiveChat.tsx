import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import logoSimadik from '../assets/LogoSimadik.png';
import '../assets/styles/livechat.css';

interface Message {
  id: number;
  sender: 'user' | 'admin';
  message: string;
  created_at: string;
}

const LiveChat: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const initials = user?.name ? user.name.substring(0, 2).toUpperCase() : 'U';

  const isFetching = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchMessages = async () => {
    if (!user?.id || isFetching.current) return;
    
    // Abort previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    isFetching.current = true;
    try {
      const res = await api.get(`/get_chat.php?sender_id=${user.id}&receiver_id=1`, {
        signal: abortControllerRef.current.signal
      });
      
      const newMapped = res.data.map((msg: any) => ({
        id: msg.id,
        sender: msg.sender_id == user.id ? 'user' : 'admin',
        message: msg.message,
        created_at: msg.created_at
      }));

      setMessages(prev => {
        if (prev.length !== newMapped.length || (prev.length > 0 && prev[prev.length - 1].id !== newMapped[newMapped.length - 1].id)) {
          const hasNewAdminMsg = newMapped.some((m: any) => m.sender === 'admin' && !prev.find(p => p.id === m.id));
          if (hasNewAdminMsg) {
             api.post('/read_chat.php', { sender_id: 1, receiver_id: user.id }).catch(() => {});
          }
          return newMapped;
        }
        return prev;
      });
    } catch (err: any) { 
      if (err.name === 'CanceledError' || err.name === 'AbortError') return;
      console.error('Fetch error:', err.response?.status === 403 ? '403 Forbidden - Terdeteksi limitasi hosting atau proteksi bot.' : err); 
    } finally {
      isFetching.current = false;
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 15000); // Diperlama lagi ke 15 detik untuk keamanan
    return () => {
      clearInterval(interval);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [user?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user?.id) return;
    setSending(true);
    try {
      await api.post('/post_chat.php', { 
        sender_id: user.id, 
        receiver_id: 1, 
        message: input 
      });
      setInput('');
      fetchMessages();
    } catch (err) { console.error(err); }
    finally { setSending(false); }
  };

  return (
    <div className="livechat-container">

      {/* NAVBAR */}
      <nav className="livechat-nav">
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

      {/* CHAT WRAPPER */}
      <div className="chat-wrapper">
        <div className="chat-container">

          {/* CHAT HEADER */}
          <div className="chat-header">
            <div className="status-dot" />
            <div>
              <p className="header-title">Live Chat SIMADIK</p>
              <p className="header-subtitle">Tim kami akan segera membalas</p>
            </div>
          </div>

          {/* MESSAGES */}
          <div className="messages-area">
            {messages.length === 0 && (
              <div className="empty-chat">
                Belum ada percakapan. Mulai chat dengan petugas kami.
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} className={`message-row ${msg.sender === 'user' ? 'user' : 'admin'}`}>
                <div>
                  <div className="message-bubble">
                    {msg.message}
                  </div>
                  <div className="message-time">
                    {new Date(msg.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* INPUT */}
          <form onSubmit={handleSend} className="input-area">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Tulis pesan Anda..."
              className="message-input"
            />
            <button type="submit" disabled={sending || !input.trim()} className="send-btn">
              Kirim
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
export default LiveChat;