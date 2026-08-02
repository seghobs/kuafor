'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import { useApp } from '@/context/AppContext';
import { Calendar, Clock, Scissors, User as UserIcon, LogOut, CheckCircle2, AlertTriangle, Plus, Trash2, CalendarDays, Wallet, CreditCard, Lock } from 'lucide-react';
import Link from 'next/link';

export default function CustomerDashboard() {
  const { currentUser, appointments, logout, updateAppointmentStatus, getStylistById, getServiceById, loadBalance, withdrawBalance, homepageSettings } = useApp();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);

  // Wallet loading states
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [loadAmount, setLoadAmount] = useState<number>(200);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [walletLoading, setWalletLoading] = useState(false);
  const [walletStatus, setWalletStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  // 3D Secure Mock states
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpTimer, setOtpTimer] = useState(120);

  // Wallet withdrawal states
  const [isWithdrawModalOpen, setIsWithdrawModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(200);
  const [withdrawCustomAmount, setWithdrawCustomAmount] = useState<string>('');
  const [iban, setIban] = useState('');
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawStatus, setWithdrawStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  // 3D Secure Timer countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (is3DModalOpen && otpTimer > 0) {
      timer = setTimeout(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [is3DModalOpen, otpTimer]);

  const handleWithdrawBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = withdrawCustomAmount ? parseFloat(withdrawCustomAmount) : withdrawAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) {
      setWithdrawStatus({ success: false, message: 'Geçersiz tutar girdiniz.' });
      return;
    }

    if (!iban.trim()) {
      setWithdrawStatus({ success: false, message: 'Lütfen IBAN numaranızı girin.' });
      return;
    }

    if (currentUser && (currentUser.balance ?? 0) < finalAmount) {
      setWithdrawStatus({ success: false, message: 'Cüzdanınızda çekmek istediğiniz kadar bakiye bulunmamaktadır.' });
      return;
    }

    setWithdrawLoading(true);
    setWithdrawStatus(null);

    try {
      const res = await withdrawBalance(finalAmount);
      if (res.success) {
        setWithdrawStatus({ success: true, message: `${finalAmount} TL tutarında para çekme talebi başarıyla işleme alındı ve bankanıza aktarıldı!` });
        setWithdrawCustomAmount('');
        setIban('');
        setTimeout(() => {
          setIsWithdrawModalOpen(false);
          setWithdrawStatus(null);
        }, 1800);
      } else {
        setWithdrawStatus({ success: false, message: res.error || 'Para çekme başarısız oldu.' });
      }
    } catch (err) {
      setWithdrawStatus({ success: false, message: 'Sunucuyla bağlantı kurulamadı.' });
    } finally {
      setWithdrawLoading(false);
    }
  };

  const handleLoadBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmount = customAmount ? parseFloat(customAmount) : loadAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) {
      setWalletStatus({ success: false, message: 'Geçersiz tutar girdiniz.' });
      return;
    }

    if (!cardNumber || !cardHolder || !cardExpiry || !cardCvv) {
      setWalletStatus({ success: false, message: 'Lütfen tüm kart bilgilerini doldurun.' });
      return;
    }

    // Validate Card Number (16 digits)
    const cleanCardNumber = cardNumber.replace(/\s+/g, '');
    if (cleanCardNumber.length !== 16 || !/^\d+$/.test(cleanCardNumber)) {
      setWalletStatus({ success: false, message: 'Geçersiz kart numarası. Lütfen 16 haneli kart numaranızı girin.' });
      return;
    }

    // Validate Expiry Date (MM/YY)
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
      setWalletStatus({ success: false, message: 'Geçersiz son kullanma tarihi. Format AA/YY şeklinde olmalıdır.' });
      return;
    }
    const [monthStr, yearStr] = cardExpiry.split('/');
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10);
    if (month < 1 || month > 12) {
      setWalletStatus({ success: false, message: 'Geçersiz ay değeri. (01 - 12 arası olmalıdır)' });
      return;
    }
    if (year < 26 || (year === 26 && month < 8)) {
      setWalletStatus({ success: false, message: 'Kartın son kullanma tarihi geçmiş.' });
      return;
    }

    // Validate CVV (3 digits)
    if (!/^\d{3}$/.test(cardCvv)) {
      setWalletStatus({ success: false, message: 'Geçersiz CVV. 3 haneli güvenlik kodunu girin.' });
      return;
    }

    // Pass validations, prompt mock 3D Secure SMS Verification Code
    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomOtp);
    setIs3DModalOpen(true);
    setOtpTimer(120);
    setOtpCode('');
    setOtpError(null);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpTimer === 0) {
      setOtpError('Doğrulama kodunun süresi doldu. Lütfen formu kapatıp tekrar deneyin.');
      return;
    }

    if (otpCode !== generatedOtp) {
      setOtpError('Hatalı SMS şifresi. Lütfen tekrar deneyin.');
      return;
    }

    setWalletLoading(true);
    setWalletStatus(null);
    setOtpError(null);

    const finalAmount = customAmount ? parseFloat(customAmount) : loadAmount;

    try {
      const res = await loadBalance(finalAmount);
      if (res.success) {
        setWalletStatus({ success: true, message: `${finalAmount} TL bakiyeniz cüzdanınıza başarıyla eklendi!` });
        setCustomAmount('');
        setCardNumber('');
        setCardHolder('');
        setCardExpiry('');
        setCardCvv('');
        setIs3DModalOpen(false);
        setTimeout(() => {
          setIsWalletModalOpen(false);
          setWalletStatus(null);
        }, 1800);
      } else {
        setOtpError(res.error || 'Yükleme başarısız oldu.');
      }
    } catch (err) {
      setOtpError('Ödeme sunucusuyla bağlantı kurulamadı.');
    } finally {
      setWalletLoading(false);
    }
  };

  const handleResendOtp = () => {
    const randomOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(randomOtp);
    setOtpTimer(120);
    setOtpCode('');
    setOtpError(null);
  };

  // If not logged in, show access denied prompt with login trigger
  if (!currentUser) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 1.25rem 80px 1.25rem', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)' }}>
          <div className="glass" style={{ maxWidth: '480px', width: '100%', borderRadius: 'var(--radius-lg)', padding: '3rem 2rem', textAlign: 'center', border: '1px solid var(--border-color)' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(212, 175, 55, 0.05)',
              border: '1px solid var(--border-color)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--gold-primary)',
              marginBottom: '1.5rem'
            }}>
              <CalendarDays size={32} />
            </div>
            
            <h2 className="serif-font" style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Giriş Yapılması Gerekiyor</h2>
            
            <p className="text-muted" style={{ fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              Randevularınızı görmek, durumlarını kontrol etmek veya iptal etmek için lütfen üye girişi yapın.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button onClick={() => setIsAuthOpen(true)} className="btn btn-primary" style={{ width: '100%' }}>
                Giriş Yap / Kayıt Ol
              </button>
              <Link href="/" className="btn btn-secondary" style={{ width: '100%' }}>
                Ana Sayfaya Dön
              </Link>
            </div>
          </div>
        </main>
        <Footer />
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    );
  }

  // Filter user's appointments
  const myAppointments = appointments.filter(app => app.userId === currentUser.id);
  
  const activeAppointments = myAppointments.filter(app => app.status === 'PENDING' || app.status === 'APPROVED');
  const pastAppointments = myAppointments.filter(app => app.status === 'CANCELLED');

  const handleCancelClick = (id: string) => {
    setCancelTarget(id);
  };

  const confirmCancel = () => {
    if (cancelTarget) {
      updateAppointmentStatus(cancelTarget, 'CANCELLED');
      setCancelTarget(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '120px 0 80px 0', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)' }}>
        <div className="container">
          
          {/* Dashboard Header */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1.5rem',
            marginBottom: '3rem',
            borderBottom: '1px solid rgba(255,255,255,0.05)',
            paddingBottom: '1.5rem'
          }}>
            <div>
              <span style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>
                Müşteri Paneli
              </span>
              <h1 className="serif-font" style={{ fontSize: '2.5rem', marginTop: '0.25rem' }}>
                Merhaba, {currentUser.name}
              </h1>
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                Hesabınız: {currentUser.email} | {currentUser.phone}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link href="/booking" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem' }}>
                <Plus size={16} />
                <span>Yeni Randevu</span>
              </Link>
              <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.9rem', color: 'var(--danger)', borderColor: 'rgba(239,68,68,0.2)' }}>
                <LogOut size={16} />
                <span>Çıkış Yap</span>
              </button>
            </div>
          </div>

          {/* Grid Layout */}
          <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '2.5rem' }} className="dashboard-grid">
            
            {/* Left Col: Appointments List */}
            <div>
              {/* Active appointments */}
              <h2 className="serif-font" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span>Aktif Randevularınız</span>
                <span style={{ fontSize: '0.85rem', padding: '0.1rem 0.5rem', background: 'rgba(212,175,55,0.1)', borderRadius: '10px', color: 'var(--gold-primary)', fontWeight: 600 }}>
                  {activeAppointments.length}
                </span>
              </h2>

              {activeAppointments.length === 0 ? (
                <div className="glass" style={{ padding: '3rem 2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px dashed var(--border-color)', marginBottom: '3rem' }}>
                  <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Şu an için planlanmış herhangi bir aktif randevunuz bulunmamaktadır.</p>
                  <Link href="/booking" className="btn btn-primary">Randevu Al</Link>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '3rem' }}>
                  {activeAppointments.map((app) => {
                    const stylist = getStylistById(app.stylistId);
                    const service = getServiceById(app.serviceId);
                    const isPending = app.status === 'PENDING';

                    return (
                      <div 
                        key={app.id}
                        className="glass"
                        style={{
                          borderRadius: 'var(--radius-md)',
                          padding: '1.5rem',
                          border: '1px solid var(--border-color)',
                          borderLeft: '4px solid ' + (isPending ? 'var(--gold-primary)' : 'var(--success)'),
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '1.5rem'
                        }}
                      >
                        {/* Appointment Details */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>KOD: {app.id}</span>
                          <h3 style={{ fontSize: '1.2rem', fontWeight: 600 }}>{service?.name}</h3>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <UserIcon size={14} color="var(--gold-primary)" />
                              Stilist: {stylist?.name}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Clock size={14} color="var(--gold-primary)" />
                              Süre: {service?.duration} dk
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Scissors size={14} color="var(--gold-primary)" />
                              Ücret: {service?.price} TL
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <CreditCard size={14} color="var(--gold-primary)" />
                              Ödeme: {app.paymentMethod || 'Nakit'}
                            </span>
                          </div>
                        </div>

                        {/* Date & Action */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end', fontWeight: 600, color: 'var(--text-primary)' }}>
                              <Calendar size={14} color="var(--gold-primary)" />
                              <span>{app.date}</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--gold-primary)', fontWeight: 600 }}>{app.timeSlot}</span>
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              padding: '0.25rem 0.6rem',
                              borderRadius: 'var(--radius-sm)',
                              backgroundColor: isPending ? 'rgba(212,175,55,0.1)' : 'rgba(16,185,129,0.1)',
                              color: isPending ? 'var(--gold-primary)' : 'var(--success)',
                              border: '1px solid ' + (isPending ? 'rgba(212,175,55,0.2)' : 'rgba(16,185,129,0.2)')
                            }}>
                              {isPending ? 'ONAY BEKLİYOR' : 'ONAYLANDI'}
                            </span>
                            
                            <button 
                              onClick={() => handleCancelClick(app.id)}
                              className="btn btn-ghost" 
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem', color: 'var(--danger)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                            >
                              <Trash2 size={12} />
                              İptal Et
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* History / Cancelled appointments */}
              <h2 className="serif-font" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>İptal Edilen Randevular</h2>
              {pastAppointments.length === 0 ? (
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>İptal edilmiş randevunuz bulunmamaktadır.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {pastAppointments.map((app) => {
                    const service = getServiceById(app.serviceId);
                    return (
                      <div 
                        key={app.id} 
                        className="glass" 
                        style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,255,255,0.03)', opacity: 0.6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        <div>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>KOD: {app.id}</span>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{service?.name}</h4>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.date} @ {app.timeSlot}</span>
                        </div>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--danger)', backgroundColor: 'rgba(239,68,68,0.05)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                          İPTAL EDİLDİ
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Col: Info panel */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {/* Gold Cüzdan Card */}
              {homepageSettings?.is_wallet_active !== 0 && (
                <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: 'linear-gradient(135deg, rgba(212,175,55,0.05) 0%, rgba(0,0,0,0) 100%)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <Wallet size={18} color="var(--gold-primary)" />
                    <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-primary)', margin: 0 }}>Dijital Cüzdanım</h3>
                  </div>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mevcut Bakiyeniz</span>
                    <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                      {(currentUser.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} <span style={{ fontSize: '1.2rem', color: 'var(--gold-primary)' }}>TL</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button 
                      onClick={() => setIsWalletModalOpen(true)}
                      className="btn btn-primary" 
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.6rem 0.5rem', fontSize: '0.8rem' }}
                    >
                      <CreditCard size={14} />
                      <span>Bakiye Yükle</span>
                    </button>
                    <button 
                      onClick={() => setIsWithdrawModalOpen(true)}
                      className="btn btn-secondary" 
                      style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', padding: '0.6rem 0.5rem', fontSize: '0.8rem', borderColor: 'var(--gold-primary)', color: 'var(--gold-primary)' }}
                    >
                      <Wallet size={14} />
                      <span>Para Çek</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-primary)', marginBottom: '1rem' }}>Salon Hatırlatmaları</h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', padding: 0 }}>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} color="var(--gold-primary)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <span>Lütfen randevu saatinizden <strong>10 dakika önce</strong> salonda olmaya özen gösteriniz.</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} color="var(--gold-primary)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <span>Randevu iptal işlemlerinizi randevunuza en geç <strong>2 saat kalana kadar</strong> gerçekleştirebilirsiniz.</span>
                  </li>
                  <li style={{ display: 'flex', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} color="var(--gold-primary)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
                    <span>Randevu saatinizde gecikme yaşanması durumunda hizmet sürenizde kısıtlama uygulanabilir.</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>

        </div>
      </main>

      {/* Cancel Confirmation Popup */}
      {cancelTarget && (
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
          zIndex: 1000
        }}>
          <div className="glass" style={{ maxWidth: '400px', width: '100%', borderRadius: 'var(--radius-md)', padding: '2rem', textAlign: 'center', margin: '1rem' }}>
            <AlertTriangle size={48} color="var(--danger)" style={{ marginBottom: '1rem' }} />
            <h3 className="serif-font" style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>Randevuyu İptal Et</h3>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Bu randevuyu iptal etmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setCancelTarget(null)} className="btn btn-secondary" style={{ flex: 1 }}>Vazgeç</button>
              <button onClick={confirmCancel} className="btn btn-danger" style={{ flex: 1 }}>Evet, İptal Et</button>
            </div>
          </div>
        </div>
      )}

      {/* Wallet Balance Load Modal */}
      {isWalletModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="glass card-padding" style={{ maxWidth: '440px', width: '100%', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: '#0a0908' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wallet size={20} color="var(--gold-primary)" />
                <h3 className="serif-font" style={{ fontSize: '1.5rem', margin: 0 }}>Bakiye Yükle</h3>
              </div>
              <button 
                onClick={() => {
                  setIsWalletModalOpen(false);
                  setWalletStatus(null);
                }} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                &times;
              </button>
            </div>

            {walletStatus && (
              <div style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: walletStatus.success ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                border: `1px solid ${walletStatus.success ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                color: walletStatus.success ? 'var(--success)' : 'var(--danger)',
                fontSize: '0.85rem',
                marginBottom: '1.5rem'
              }}>
                {walletStatus.message}
              </div>
            )}

            <form onSubmit={handleLoadBalance} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Quick Amount Select */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>Hızlı Tutar Seçin (TL)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                  {[100, 200, 500, 1000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setLoadAmount(amt);
                        setCustomAmount('');
                      }}
                      style={{
                        padding: '0.5rem 0',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        backgroundColor: (loadAmount === amt && !customAmount) ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${(loadAmount === amt && !customAmount) ? 'var(--gold-primary)' : 'rgba(255,255,255,0.08)'}`,
                        borderRadius: 'var(--radius-sm)',
                        color: (loadAmount === amt && !customAmount) ? 'var(--gold-primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Amount */}
              <div className="form-group">
                <label htmlFor="customAmount" className="form-label">Farklı Bir Tutar Girin (TL)</label>
                <input
                  type="number"
                  id="customAmount"
                  placeholder="Örn: 350"
                  className="form-input"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                  }}
                />
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', margin: '0.5rem 0', padding: '0.75rem 0 0 0' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>Kart Bilgileri (Simüle Edilmiş Ödeme)</span>
                
                {/* Cardholder Name */}
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label htmlFor="cardHolder" className="form-label">Kart Üzerindeki İsim</label>
                  <input
                    type="text"
                    id="cardHolder"
                    placeholder="Ad Soyad"
                    required
                    className="form-input"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                  />
                </div>

                {/* Card Number */}
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label htmlFor="cardNumber" className="form-label">Kart Numarası</label>
                  <input
                    type="text"
                    id="cardNumber"
                    placeholder="XXXX XXXX XXXX XXXX"
                    required
                    className="form-input"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </div>

                {/* Expiry & CVV */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label htmlFor="cardExpiry" className="form-label">Son Kullanma</label>
                    <input
                      type="text"
                      id="cardExpiry"
                      placeholder="AA/YY"
                      required
                      className="form-input"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cardCvv" className="form-label">CVV (Güvenlik Kodu)</label>
                    <input
                      type="text"
                      id="cardCvv"
                      placeholder="XXX"
                      required
                      className="form-input"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={walletLoading}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.8rem' }}
              >
                <CreditCard size={18} />
                <span>{walletLoading ? 'İşlem Yapılıyor...' : 'Güvenli Ödeme Yap ve Yükle'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3D Secure OTP Modal */}
      {is3DModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1100,
          padding: '1rem'
        }}>
          <div className="glass card-padding" style={{ maxWidth: '400px', width: '100%', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: '#0a0908', textAlign: 'center' }}>
            {/* Header / Logo */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>
              <Lock size={18} color="var(--gold-primary)" />
              <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.1em', color: 'var(--text-primary)' }}>GOLD BANK 3D SECURE</span>
            </div>

            {/* Error Message */}
            {otpError && (
              <div style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: 'var(--danger)',
                fontSize: '0.8rem',
                marginBottom: '1rem',
                textAlign: 'left'
              }}>
                {otpError}
              </div>
            )}

            {/* Simulated Info Box */}
            <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'rgba(212,175,55,0.03)', border: '1px solid rgba(212,175,55,0.1)', marginBottom: '1.5rem', fontSize: '0.8rem', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>İşlem Tutarı:</span>
                <strong style={{ color: 'var(--gold-primary)' }}>{(customAmount ? parseFloat(customAmount) : loadAmount)} TL</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Kart Sahibi:</span>
                <strong>{cardHolder}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Kart No:</span>
                <strong>**** **** **** {cardNumber.replace(/\s+/g, '').slice(-4)}</strong>
              </div>
            </div>

            {/* Simulation Guidance box */}
            <div style={{
              background: 'rgba(212,175,55,0.08)',
              border: '1px dashed var(--gold-primary)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              fontSize: '0.8rem',
              color: 'var(--gold-primary)',
              marginBottom: '1.5rem'
            }}>
              <span style={{ fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>🔑 SİMÜLASYON SMS KODU</span>
              Lütfen aşağıdaki 6 haneli doğrulama kodunu giriniz:
              <strong style={{ display: 'block', fontSize: '1.25rem', marginTop: '0.25rem', letterSpacing: '3px' }}>{generatedOtp}</strong>
            </div>

            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group" style={{ textAlign: 'left' }}>
                <label htmlFor="otpCode" className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>SMS Onay Kodu</label>
                <input
                  type="text"
                  id="otpCode"
                  placeholder="------"
                  maxLength={6}
                  required
                  className="form-input"
                  style={{ textAlign: 'center', fontSize: '1.5rem', letterSpacing: '4px', padding: '0.5rem' }}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                />
              </div>

              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                {otpTimer > 0 ? (
                  <span>Kalan Süre: <strong>{otpTimer}</strong> saniye</span>
                ) : (
                  <div>
                    <span style={{ color: 'var(--danger)', display: 'block', marginBottom: '0.5rem' }}>Kodun süresi doldu!</span>
                    <button type="button" onClick={handleResendOtp} style={{ background: 'transparent', border: 'none', color: 'var(--gold-primary)', cursor: 'pointer', textDecoration: 'underline', fontWeight: 600 }}>
                      Yeni Kod Gönder
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIs3DModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  İptal Et
                </button>
                <button
                  type="submit"
                  disabled={walletLoading || otpTimer === 0}
                  className="btn btn-primary"
                  style={{ flex: 1, padding: '0.75rem' }}
                >
                  {walletLoading ? 'Doğrulanıyor...' : 'Onayla'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Wallet Balance Withdraw Modal */}
      {isWithdrawModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="glass card-padding" style={{ maxWidth: '440px', width: '100%', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', background: '#0a0908' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wallet size={20} color="var(--gold-primary)" />
                <h3 className="serif-font" style={{ fontSize: '1.5rem', margin: 0 }}>Para Çek</h3>
              </div>
              <button 
                onClick={() => {
                  setIsWithdrawModalOpen(false);
                  setWithdrawStatus(null);
                }} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                &times;
              </button>
            </div>

            {withdrawStatus && (
              <div style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: withdrawStatus.success ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                border: `1px solid ${withdrawStatus.success ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                color: withdrawStatus.success ? 'var(--success)' : 'var(--danger)',
                fontSize: '0.85rem',
                marginBottom: '1.5rem'
              }}>
                {withdrawStatus.message}
              </div>
            )}

            <form onSubmit={handleWithdrawBalance} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Quick Amount Select */}
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>Hızlı Tutar Seçin (TL)</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                  {[100, 200, 500, 1000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setWithdrawAmount(amt);
                        setWithdrawCustomAmount('');
                      }}
                      style={{
                        padding: '0.5rem 0',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                        backgroundColor: (withdrawAmount === amt && !withdrawCustomAmount) ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.02)',
                        border: `1px solid ${(withdrawAmount === amt && !withdrawCustomAmount) ? 'var(--gold-primary)' : 'rgba(255,255,255,0.08)'}`,
                        borderRadius: 'var(--radius-sm)',
                        color: (withdrawAmount === amt && !withdrawCustomAmount) ? 'var(--gold-primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Amount */}
              <div className="form-group">
                <label htmlFor="withdrawCustomAmount" className="form-label">Farklı Bir Tutar Girin (TL)</label>
                <input
                  type="number"
                  id="withdrawCustomAmount"
                  placeholder="Örn: 350"
                  className="form-input"
                  value={withdrawCustomAmount}
                  onChange={(e) => {
                    setWithdrawCustomAmount(e.target.value);
                  }}
                />
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', margin: '0.5rem 0', padding: '0.75rem 0 0 0' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.75rem', fontWeight: 600 }}>Hesap Bilgileri (Simüle Edilmiş Transfer)</span>
                
                {/* IBAN */}
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label htmlFor="iban" className="form-label">IBAN Numarası</label>
                  <input
                    type="text"
                    id="iban"
                    placeholder="TRXX XXXX XXXX XXXX XXXX XX"
                    required
                    className="form-input"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={withdrawLoading}
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.8rem' }}
              >
                <Wallet size={18} />
                <span>{withdrawLoading ? 'İşlem Yapılıyor...' : 'Güvenli Çekim Talebi Gönder'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Styles for Grid layout */}
      <style jsx>{`
        @media (max-width: 900px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      <Footer />
    </div>
  );
}
