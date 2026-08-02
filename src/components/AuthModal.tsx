'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { X, Mail, Phone, User as UserIcon, Lock, Sparkles, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { login, signup } = useApp();
  const [viewMode, setViewMode] = useState<'login' | 'signup' | 'forgot_request' | 'forgot_reset'>('login');
  
  // Form states (Login/Signup)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [identifier, setIdentifier] = useState('');
  
  // Form states (Forgot password)
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleStandardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      if (viewMode === 'login') {
        if (!identifier || !password) {
          setError('Lütfen tüm alanları doldurun.');
          setIsSubmitting(false);
          return;
        }
        const res = await login(identifier, password);
        if (res.success) {
          setSuccess('Başarıyla giriş yapıldı!');
          setTimeout(() => {
            onClose();
            // Reset form
            setIdentifier('');
            setPassword('');
          }, 1000);
        } else {
          setError(res.error || 'Giriş yapılamadı.');
        }
      } else if (viewMode === 'signup') {
        if (!name || !email || !phone || !password) {
          setError('Lütfen tüm alanları doldurun.');
          setIsSubmitting(false);
          return;
        }
        const res = await signup(name, email, phone, password, 'customer');
        if (res.success) {
          setSuccess('Hesabınız başarıyla oluşturuldu!');
          setTimeout(() => {
            setViewMode('login');
            // Reset form
            setName('');
            setEmail('');
            setPhone('');
            setPassword('');
            setSuccess(null);
          }, 1500);
        } else {
          setError(res.error || 'Kayıt işlemi başarısız.');
        }
      }
    } catch (err) {
      setError('Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.smtpActive) {
          setSuccess(data.message || 'Güvenlik kodu e-postanıza gönderildi.');
        } else {
          // If SMTP is inactive, display code on-screen so the admin can test easily
          setSuccess(`${data.message} Kod: ${data.devCode}`);
        }
        setTimeout(() => {
          setViewMode('forgot_reset');
          setSuccess(null);
        }, data.devCode ? 4000 : 2000);
      } else {
        setError(data.error || 'Kod gönderilemedi.');
      }
    } catch (err) {
      setError('Bir bağlantı hatası oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword !== confirmPassword) {
      setError('Şifreler birbiriyle uyuşmuyor.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail, code: resetCode, newPassword })
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess(data.message || 'Şifreniz başarıyla sıfırlandı.');
        setTimeout(() => {
          setViewMode('login');
          setForgotEmail('');
          setResetCode('');
          setNewPassword('');
          setConfirmPassword('');
          setSuccess(null);
        }, 2000);
      } else {
        setError(data.error || 'Şifre güncellenemedi.');
      }
    } catch (err) {
      setError('Bir bağlantı hatası oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem'
      }}>
        {/* Backdrop clickable */}
        <div style={{ position: 'absolute', width: '100%', height: '100%', cursor: 'pointer' }} onClick={onClose} />

        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="glass" 
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '460px',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 1001,
            border: '1px solid var(--border-color)'
          }}
        >
          {/* Header design */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(20, 18, 16, 0.95), rgba(10, 9, 8, 0.95))',
            padding: '2rem 2rem 1rem 2rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            position: 'relative'
          }}>
            <button 
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'rgba(255,255,255,0.03)',
                border: 'none',
                color: 'var(--text-secondary)',
                padding: '0.4rem',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Sparkles size={18} color="var(--gold-primary)" />
              <span className="serif-font" style={{ fontSize: '0.85rem', letterSpacing: '0.2em', color: 'var(--gold-primary)', fontWeight: 600, textTransform: 'uppercase' }}>
                Kuaför Değişim Üyelik
              </span>
            </div>

            <h2 className="serif-font" style={{ fontSize: '1.75rem', fontWeight: 600 }}>
              {viewMode === 'login' && 'Hoş Geldiniz'}
              {viewMode === 'signup' && 'Hesap Oluşturun'}
              {viewMode === 'forgot_request' && 'Şifremi Unuttum'}
              {viewMode === 'forgot_reset' && 'Yeni Şifre Belirle'}
            </h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {viewMode === 'login' && 'Randevularınızı kontrol etmek için giriş yapın.'}
              {viewMode === 'signup' && 'Aramıza katılın ve hızlıca randevu alın.'}
              {viewMode === 'forgot_request' && 'Güvenlik kodu almak için e-posta adresinizi giriniz.'}
              {viewMode === 'forgot_reset' && 'E-postanıza gönderilen kod ile yeni şifrenizi tanımlayın.'}
            </p>
          </div>

          {/* Messages block */}
          <div style={{ padding: '1.5rem 2rem 0 2rem' }}>
            {error && (
              <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                color: 'var(--danger)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                textAlign: 'center'
              }}>
                {error}
              </div>
            )}

            {success && (
              <div style={{
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                color: 'var(--success)',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.9rem',
                textAlign: 'center'
              }}>
                {success}
              </div>
            )}
          </div>

          {/* Form Content - Login and Signup */}
          {(viewMode === 'login' || viewMode === 'signup') && (
            <form onSubmit={handleStandardSubmit} style={{ padding: '1rem 2rem 2rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {viewMode === 'login' ? (
                <>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">E-posta veya Telefon Numarası</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="ornek@domain.com veya 05xxxxxxxxx"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        style={{ paddingLeft: '2.75rem' }}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="form-label" style={{ margin: 0 }}>Şifre</label>
                      <button 
                        type="button" 
                        onClick={() => { setViewMode('forgot_request'); setError(null); setSuccess(null); }}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', textDecoration: 'underline' }}
                      >
                        Şifremi Unuttum
                      </button>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <Lock size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input 
                        type="password" 
                        className="form-input" 
                        placeholder="Şifrenizi girin"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ paddingLeft: '2.75rem' }}
                        required
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Ad Soyad</label>
                    <div style={{ position: 'relative' }}>
                      <UserIcon size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Adınızı ve soyadınızı girin"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        style={{ paddingLeft: '2.75rem' }}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">E-posta Adresi</label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input 
                        type="email" 
                        className="form-input" 
                        placeholder="ornek@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={{ paddingLeft: '2.75rem' }}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Telefon Numarası</label>
                    <div style={{ position: 'relative' }}>
                      <Phone size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input 
                        type="tel" 
                        className="form-input" 
                        placeholder="05xxxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ paddingLeft: '2.75rem' }}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Şifre</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                      <input 
                        type="password" 
                        className="form-input" 
                        placeholder="Şifrenizi oluşturun"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={{ paddingLeft: '2.75rem' }}
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'İşlem yapılıyor...' : (viewMode === 'login' ? 'Giriş Yap' : 'Kayıt Ol')}
              </button>

              <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => { setViewMode(viewMode === 'login' ? 'signup' : 'login'); setError(null); setSuccess(null); }}
                  style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  {viewMode === 'login' ? 'Hesabınız yok mu? Kayıt olun' : 'Zaten üye misiniz? Giriş yapın'}
                </button>
              </div>
            </form>
          )}

          {/* Form Content - Forgot Request */}
          {viewMode === 'forgot_request' && (
            <form onSubmit={handleSendResetCode} style={{ padding: '1rem 2rem 2rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Kayıtlı E-posta Adresi</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input 
                    type="email" 
                    className="form-input" 
                    placeholder="ornek@domain.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    style={{ paddingLeft: '2.75rem' }}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Kod Gönderiliyor...' : 'Güvenlik Kodu Gönder'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => { setViewMode('login'); setError(null); setSuccess(null); }}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Giriş Ekranına Geri Dön
                </button>
              </div>
            </form>
          )}

          {/* Form Content - Forgot Reset */}
          {viewMode === 'forgot_reset' && (
            <form onSubmit={handleResetPassword} style={{ padding: '1rem 2rem 2rem 2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">6 Haneli Güvenlik Kodu</label>
                <div style={{ position: 'relative' }}>
                  <Key size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="123456"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    style={{ paddingLeft: '2.75rem', letterSpacing: '0.1em' }}
                    maxLength={6}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Yeni Şifre</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="Yeni şifrenizi oluşturun"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ paddingLeft: '2.75rem' }}
                    required
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Yeni Şifre Tekrar</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} color="var(--gold-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                  <input 
                    type="password" 
                    className="form-input" 
                    placeholder="Şifrenizi onaylayın"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{ paddingLeft: '2.75rem' }}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', marginTop: '0.5rem' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Şifre Güncelleniyor...' : 'Şifreyi Sıfırla'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <button 
                  type="button" 
                  onClick={() => { setViewMode('forgot_request'); setError(null); setSuccess(null); }}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer', textDecoration: 'underline' }}
                >
                  Yeni Kod İste
                </button>
              </div>
            </form>
          )}

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AuthModal;
