'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { MessageSquare, Send } from 'lucide-react';
import Link from 'next/link';

const playNotificationSound = () => {
  try {
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtxClass) return;
    const audioCtx = new AudioCtxClass();
    
    const playTone = (freq: number, start: number, duration: number) => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      
      gainNode.gain.setValueAtTime(0.08, start);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      
      osc.start(start);
      osc.stop(start + duration);
    };

    const now = audioCtx.currentTime;
    playTone(587.33, now, 0.12); // D5
    playTone(880.00, now + 0.08, 0.25); // A5
  } catch (err) {
    console.warn('AudioContext failed to play sound:', err);
  }
};

const LiveChatWidget: React.FC = () => {
  const { currentUser, users, messages, sendMessage, markMessagesAsRead, homepageSettings } = useApp();
  
  if (homepageSettings?.is_chat_active === 0 || homepageSettings?.is_holiday_active === 1) {
    return null;
  }

  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const adminUser = users ? users.find(u => u.role === 'admin') : null;
  const adminName = adminUser ? adminUser.name : 'Yönetici';

  // Filter messages between current user and admin
  const chatMessages = messages.filter(
    (msg) =>
      (msg.senderId === currentUser?.id && msg.receiverId === 'admin') ||
      (msg.senderId === 'admin' && msg.receiverId === currentUser?.id)
  );

  // Check for new unread messages from admin
  const unreadCount = messages.filter(
    (msg) => msg.senderId === 'admin' && msg.receiverId === currentUser?.id && msg.isRead === 0
  ).length;

  const prevMessagesCount = useRef(chatMessages.length);

  useEffect(() => {
    if (chatMessages.length > prevMessagesCount.current) {
      const lastMessage = chatMessages[chatMessages.length - 1];
      if (lastMessage && lastMessage.senderId === 'admin') {
        playNotificationSound();
        setIsOpen(true); // Auto expand chat box on new message (Facebook Classic Style)
      }
    }
    prevMessagesCount.current = chatMessages.length;
  }, [chatMessages.length]);

  useEffect(() => {
    if (isOpen && chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, chatMessages.length]);

  useEffect(() => {
    // Mark messages as read when opening the chat window
    if (isOpen && currentUser && unreadCount > 0) {
      markMessagesAsRead('admin', currentUser.id);
    }
  }, [isOpen, unreadCount, currentUser]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !currentUser || sending) return;

    setSending(true);
    const text = inputText;
    setInputText('');

    try {
      const res = await sendMessage(currentUser.id, 'admin', text);
      if (res.success) {
        if (chatEndRef.current) {
          chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  if (currentUser && currentUser.role === 'admin') {
    return null;
  }

  return (
    <div className="live-chat-widget-container" style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000, fontFamily: 'var(--font-sans)' }}>
      {/* Docked Minimized Tab (Facebook Classic Style - Raised & Rounded) */}
      {!isOpen && (
        <div
          onClick={() => setIsOpen(true)}
          className="glass"
          style={{
            width: '260px',
            height: '40px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1rem',
            cursor: 'pointer',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            background: '#12100e',
            transition: 'background var(--transition-fast)'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = '#181613'}
          onMouseLeave={(e) => e.currentTarget.style.background = '#12100e'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              {adminName}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {unreadCount > 0 && (
              <span style={{
                background: 'var(--danger)',
                color: 'white',
                fontSize: '0.7rem',
                fontWeight: 'bold',
                borderRadius: '50%',
                width: '18px',
                height: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                {unreadCount}
              </span>
            )}
            <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>▲</span>
          </div>
        </div>
      )}

      {/* Expanded Chat Box (Facebook Classic Style - Raised & Rounded) */}
      {isOpen && (
        <div
          className="glass"
          style={{
            width: '320px',
            height: '440px',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 12px 40px rgba(0,0,0,0.7)',
            background: '#0a0908'
          }}
        >
          {/* Header */}
          <div
            style={{
              height: '40px',
              background: '#12100e',
              borderBottom: '1px solid var(--border-color)',
              padding: '0 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer'
            }}
            onClick={() => setIsOpen(false)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {adminName}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '0.9rem',
                padding: '0.2rem'
              }}
            >
              ▼
            </button>
          </div>

          {/* Chat Body */}
          <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(10, 9, 8, 0.4)' }}>
            {!currentUser ? (
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: '1rem',
                  padding: '0.5rem',
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: 'rgba(212,175,55,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--gold-primary)',
                    border: '1px solid rgba(212,175,55,0.1)',
                  }}
                >
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h5 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Canlı Sohbet
                  </h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem', lineHeight: '1.4' }}>
                    Salon temsilcimizle görüşmek için lütfen üye girişi yapın.
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="btn btn-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', fontWeight: 600, width: '100%' }}
                >
                  Giriş Yap / Üye Ol
                </Link>
              </div>
            ) : chatMessages.length === 0 ? (
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem',
                  color: 'var(--text-muted)',
                }}
              >
                <MessageSquare size={24} style={{ color: 'rgba(255,255,255,0.15)' }} />
                <p style={{ fontSize: '0.75rem', lineHeight: '1.4' }}>
                  Henüz bir mesajınız bulunmuyor.<br />
                  Yazarak sohbeti başlatabilirsiniz.
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isAdmin = msg.senderId === 'admin';
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: isAdmin ? 'flex-start' : 'flex-end',
                      maxWidth: '85%',
                      alignSelf: isAdmin ? 'flex-start' : 'flex-end',
                    }}
                  >
                    {isAdmin && (
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.1rem', padding: '0 0.25rem' }}>
                        {adminName}
                      </span>
                    )}
                    <div
                      style={{
                        padding: '0.6rem 0.85rem',
                        borderRadius: '12px',
                        borderTopLeftRadius: isAdmin ? 0 : '12px',
                        borderTopRightRadius: isAdmin ? '12px' : 0,
                        backgroundColor: isAdmin ? 'rgba(255,255,255,0.04)' : 'rgba(212, 175, 55, 0.1)',
                        border: `1px solid ${isAdmin ? 'rgba(255,255,255,0.06)' : 'rgba(212, 175, 55, 0.15)'}`,
                        color: 'var(--text-primary)',
                        fontSize: '0.8rem',
                        lineHeight: '1.4',
                        wordBreak: 'break-word',
                      }}
                    >
                      {msg.text}
                    </div>
                    <span
                      style={{
                        fontSize: '0.65rem',
                        color: 'var(--text-muted)',
                        marginTop: '0.15rem',
                        padding: '0 0.25rem',
                      }}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Panel */}
          {currentUser && (
            <form
              onSubmit={handleSend}
              style={{
                padding: '0.75rem',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                gap: '0.5rem',
                background: '#12100e',
              }}
            >
              <input
                type="text"
                placeholder="Mesajınızı yazın..."
                className="form-input"
                style={{
                  margin: 0,
                  fontSize: '0.8rem',
                  padding: '0.5rem 0.75rem',
                  background: '#181613',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                }}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button
                type="submit"
                disabled={!inputText.trim() || sending}
                className="btn btn-primary"
                style={{
                  padding: '0.5rem',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  flexShrink: 0,
                }}
              >
                <Send size={12} />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveChatWidget;
