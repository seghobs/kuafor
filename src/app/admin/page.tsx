'use client';

import React, { useState, useEffect, useRef } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AuthModal from '@/components/AuthModal';
import { useApp } from '@/context/AppContext';
import { Check, X, ShieldAlert, Users, Calendar, Scissors, CreditCard, Clock, CheckCircle2, XCircle, Search, Settings, Home, LogOut, Award, Shield, Heart, MapPin, Phone, Sparkles, RefreshCw, MessageSquare, Send, Wallet, Menu, ChevronLeft, Star, Puzzle, Mail } from 'lucide-react';
import Link from 'next/link';
import { User, Message } from '@/types';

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

export default function AdminPanel() {
  const { 
    currentUser, users, appointments, updateAppointmentStatus, 
    getStylistById, getServiceById, logout, homepageSettings, 
    updateHomepageSettings, services, stylists,
    addService, updateService, deleteService,
    addStylist, updateStylist, deleteStylist,
    messages, sendMessage, markMessagesAsRead, updateUserBalance
  } = useApp();
  
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'CANCELLED'>('ALL');

  // Balance Editing States
  const [editingBalanceUser, setEditingBalanceUser] = useState<User | null>(null);
  const [newBalanceInput, setNewBalanceInput] = useState<string>('');
  const [updatingBalance, setUpdatingBalance] = useState(false);

  const handleSaveBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBalanceUser) return;
    const finalBalance = parseFloat(newBalanceInput);
    if (isNaN(finalBalance) || finalBalance < 0) {
      alert('Lütfen geçerli bir bakiye tutarı girin.');
      return;
    }

    setUpdatingBalance(true);
    try {
      const res = await updateUserBalance(editingBalanceUser.id, finalBalance);
      if (res.success) {
        setEditingBalanceUser(null);
        setNewBalanceInput('');
      } else {
        alert(res.error || 'Bakiye güncellenemedi.');
      }
    } catch (err) {
      alert('Bağlantı hatası oluştu.');
    } finally {
      setUpdatingBalance(false);
    }
  };
  const [activeTab, setActiveTab] = useState<'APPOINTMENTS' | 'USERS' | 'SETTINGS' | 'SERVICES' | 'STYLISTS' | 'MESSAGES' | 'EXTENSIONS'>('APPOINTMENTS');
  
  // Chat States
  const [activeChatUserId, setActiveChatUserId] = useState<string | null>(null);
  const [chatInputText, setChatInputText] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of conversation in admin panel
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChatUserId, messages?.length, activeTab]);

  const prevMessagesCount = useRef(messages?.length || 0);

  useEffect(() => {
    if (messages && messages.length > prevMessagesCount.current) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.receiverId === 'admin' && lastMessage.senderId !== 'admin') {
        playNotificationSound();
      }
    }
    prevMessagesCount.current = messages?.length || 0;
  }, [messages?.length]);
  
  const adminUnreadCount = messages ? messages.filter(
    msg => msg.receiverId === 'admin' && msg.isRead === 0
  ).length : 0;
  
  const [editorSettings, setEditorSettings] = useState<any>(null);
  const [settingsActiveSubTab, setSettingsActiveSubTab] = useState<'GENERAL' | 'HERO' | 'HEADERS' | 'FEATURES' | 'CONTACT'>('GENERAL');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [savingModule, setSavingModule] = useState<string | null>(null);

  // Services editing states
  const [editingService, setEditingService] = useState<any>(null);
  const [serviceForm, setServiceForm] = useState<{
    name: string;
    price: number;
    duration: number;
    category: 'HAIR' | 'BEARD' | 'CARE' | 'STYLING';
    description: string;
  }>({ name: '', price: 0, duration: 30, category: 'HAIR', description: '' });
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

  // Stylists editing states
  const [editingStylist, setEditingStylist] = useState<any>(null);
  const [stylistForm, setStylistForm] = useState({ name: '', specialty: '', rating: 5.0, gradient: 'linear-gradient(135deg, #1f2937, #d4af37)', image: '' });
  const [isStylistModalOpen, setIsStylistModalOpen] = useState(false);

  // Feedback states
  const [actionStatus, setActionStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Initialize settings editor state
  useEffect(() => {
    if (homepageSettings && !editorSettings) {
      setEditorSettings({ ...homepageSettings });
    }
  }, [homepageSettings, editorSettings]);

  // SMTP and Campaign states
  const [smtpHost, setSmtpHost] = useState('');
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [smtpFrom, setSmtpFrom] = useState('');
  const [isSmtpConfigOpen, setIsSmtpConfigOpen] = useState(false);
  const [isSavingSmtp, setIsSavingSmtp] = useState(false);

  const [campaignSubject, setCampaignSubject] = useState('');
  const [campaignContent, setCampaignContent] = useState('');
  const [isSendingCampaign, setIsSendingCampaign] = useState(false);
  const [campaignResult, setCampaignResult] = useState<{ success?: boolean; message?: string } | null>(null);

  // Synchronize SMTP settings local state with backend settings
  useEffect(() => {
    if (homepageSettings) {
      setSmtpHost(homepageSettings.smtp_host || '');
      setSmtpPort(Number(homepageSettings.smtp_port) || 587);
      setSmtpUser(homepageSettings.smtp_user || '');
      setSmtpPass(homepageSettings.smtp_pass || '');
      setSmtpFrom(homepageSettings.smtp_from || '');
    }
  }, [homepageSettings]);

  // Mark messages as read when opening a conversation in the admin panel
  useEffect(() => {
    if (activeChatUserId && activeTab === 'MESSAGES') {
      const userUnreadCount = messages ? messages.filter(
        msg => msg.senderId === activeChatUserId && msg.receiverId === 'admin' && msg.isRead === 0
      ).length : 0;
      if (userUnreadCount > 0) {
        markMessagesAsRead(activeChatUserId, 'admin');
      }
    }
  }, [activeChatUserId, activeTab, messages, markMessagesAsRead]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveStatus(null);
    try {
      const res = await updateHomepageSettings(editorSettings);
      if (res.success) {
        setSaveStatus({ success: true, message: 'Anasayfa ayarları başarıyla kaydedildi!' });
      } else {
        setSaveStatus({ success: false, message: res.error || 'Ayarlar kaydedilirken hata oluştu.' });
      }
    } catch (err) {
      setSaveStatus({ success: false, message: 'Bağlantı hatası oluştu.' });
    } finally {
      setIsSaving(false);
      setTimeout(() => setSaveStatus(null), 3000);
    }
  };

  const handleSaveSmtpSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSmtp(true);
    try {
      const res = await updateHomepageSettings({
        smtp_host: smtpHost,
        smtp_port: smtpPort,
        smtp_user: smtpUser,
        smtp_pass: smtpPass,
        smtp_from: smtpFrom
      });
      if (res.success) {
        alert('SMTP ayarları başarıyla kaydedildi!');
        setIsSmtpConfigOpen(false);
      } else {
        alert('Ayarlar kaydedilirken hata oluştu: ' + res.error);
      }
    } catch (err) {
      alert('Bağlantı hatası.');
    } finally {
      setIsSavingSmtp(false);
    }
  };

  const handleSendCampaignEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setCampaignResult(null);
    setIsSendingCampaign(true);
    try {
      const res = await fetch('/api/admin/campaign-mail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: campaignSubject, content: campaignContent })
      });
      const data = await res.json();
      if (res.ok) {
        setCampaignResult({ success: true, message: data.message });
        setCampaignSubject('');
        setCampaignContent('');
      } else {
        setCampaignResult({ success: false, message: data.error || 'Gönderim başarısız.' });
      }
    } catch (err) {
      setCampaignResult({ success: false, message: 'Sunucuyla bağlantı kurulamadı.' });
    } finally {
      setIsSendingCampaign(false);
    }
  };

  const handleFeatureChange = (index: number, field: string, value: string) => {
    if (!editorSettings) return;
    let featuresList = [];
    try {
      featuresList = JSON.parse(editorSettings.features_json);
    } catch (e) {
      featuresList = [
        { id: 'f1', title: '', description: '', icon: 'Shield' },
        { id: 'f2', title: '', description: '', icon: 'Award' },
        { id: 'f3', title: '', description: '', icon: 'Heart' }
      ];
    }
    featuresList[index] = { ...featuresList[index], [field]: value };
    setEditorSettings({
      ...editorSettings,
      features_json: JSON.stringify(featuresList)
    });
  };

  // Service CRUD operations
  const handleOpenServiceModal = (service: any = null) => {
    if (service) {
      setEditingService(service);
      setServiceForm({
        name: service.name,
        price: service.price,
        duration: service.duration,
        category: service.category as 'HAIR' | 'BEARD' | 'CARE' | 'STYLING',
        description: service.description
      });
    } else {
      setEditingService(null);
      setServiceForm({ name: '', price: 300, duration: 30, category: 'HAIR', description: '' });
    }
    setActionStatus(null);
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionStatus(null);
    try {
      let res;
      if (editingService) {
        res = await updateService(editingService.id, serviceForm);
      } else {
        res = await addService(serviceForm);
      }

      if (res.success) {
        setActionStatus({ success: true, message: `Hizmet başarıyla ${editingService ? 'güncellendi' : 'eklendi'}.` });
        setTimeout(() => {
          setIsServiceModalOpen(false);
          setActionStatus(null);
        }, 1500);
      } else {
        setActionStatus({ success: false, message: res.error || 'İşlem başarısız oldu.' });
      }
    } catch (err) {
      setActionStatus({ success: false, message: 'Sunucuyla bağlantı kurulamadı.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm('Bu hizmeti silmek istediğinizden emin misiniz?')) return;
    try {
      const res = await deleteService(id);
      if (!res.success) {
        alert(res.error || 'Hizmet silinemedi.');
      }
    } catch (err) {
      alert('Hizmet silinirken bir hata oluştu.');
    }
  };

  // Stylist CRUD operations
  const handleOpenStylistModal = (stylist: any = null) => {
    if (stylist) {
      setEditingStylist(stylist);
      setStylistForm({
        name: stylist.name,
        specialty: stylist.specialty,
        rating: stylist.rating,
        gradient: stylist.gradient,
        image: stylist.image || ''
      });
    } else {
      setEditingStylist(null);
      setStylistForm({
        name: '',
        specialty: '',
        rating: 5.0,
        gradient: 'linear-gradient(135deg, #1f2937, #d4af37)',
        image: ''
      });
    }
    setActionStatus(null);
    setIsStylistModalOpen(true);
  };

  const handleSaveStylist = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setActionStatus(null);
    try {
      let res;
      if (editingStylist) {
        res = await updateStylist(editingStylist.id, stylistForm);
      } else {
        res = await addStylist(stylistForm);
      }

      if (res.success) {
        setActionStatus({ success: true, message: `Ekip üyesi başarıyla ${editingStylist ? 'güncellendi' : 'eklendi'}.` });
        setTimeout(() => {
          setIsStylistModalOpen(false);
          setActionStatus(null);
        }, 1500);
      } else {
        setActionStatus({ success: false, message: res.error || 'İşlem başarısız oldu.' });
      }
    } catch (err) {
      setActionStatus({ success: false, message: 'Sunucuyla bağlantı kurulamadı.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteStylist = async (id: string) => {
    if (!confirm('Bu ekip üyesini silmek istediğinizden emin misiniz?')) return;
    try {
      const res = await deleteStylist(id);
      if (!res.success) {
        alert(res.error || 'Ekip üyesi silinemedi.');
      }
    } catch (err) {
      alert('Ekip üyesi silinirken bir hata oluştu.');
    }
  };

  const handleAdminSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInputText.trim() || !activeChatUserId || chatSending) return;

    setChatSending(true);
    const text = chatInputText;
    setChatInputText('');

    try {
      await sendMessage('admin', activeChatUserId, text);
    } catch (err) {
      console.error('Failed to send admin message:', err);
    } finally {
      setChatSending(false);
    }
  };

  // Gating access
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 1.25rem 80px 1.25rem', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)' }}>
          <div className="glass" style={{ maxWidth: '480px', width: '100%', borderRadius: 'var(--radius-lg)', padding: '3rem 2rem', textAlign: 'center', border: '1px solid var(--border-color)' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.05)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--danger)',
              marginBottom: '1.5rem'
            }}>
              <ShieldAlert size={32} />
            </div>
            
            <h2 className="serif-font" style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>Erişim Reddedildi</h2>
            
            <p className="text-muted" style={{ fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              {currentUser ? 'Bu sayfayı görüntülemek için yönetici (admin) yetkiniz bulunmamaktadır.' : 'Yönetici panelini görüntülemek için lütfen yönetici hesabı ile giriş yapın.'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {!currentUser ? (
                <button onClick={() => setIsAuthOpen(true)} className="btn btn-primary" style={{ width: '100%' }}>
                  Yönetici Girişi Yap
                </button>
              ) : (
                <button onClick={logout} className="btn btn-danger" style={{ width: '100%' }}>
                  Farklı Hesapla Giriş Yap (Çıkış)
                </button>
              )}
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

  // Statistics Calculation
  const totalAppointments = appointments.length;
  const pendingCount = appointments.filter(app => app.status === 'PENDING').length;
  const approvedCount = appointments.filter(app => app.status === 'APPROVED').length;
  const cancelledCount = appointments.filter(app => app.status === 'CANCELLED').length;
  
  const estimatedRevenue = appointments
    .filter(app => app.status === 'APPROVED' || app.status === 'PENDING')
    .reduce((sum, app) => {
      const s = getServiceById(app.serviceId);
      return sum + (s?.price || 0);
    }, 0);

  // Filtered appointments list
  const filteredAppointments = appointments.filter(app => {
    const service = getServiceById(app.serviceId);
    const stylist = getStylistById(app.stylistId);
    
    const searchString = `${app.id} ${app.customerName} ${app.customerPhone} ${service?.name} ${stylist?.name}`.toLowerCase();
    const matchesSearch = searchString.includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)', color: 'var(--text-primary)' }}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spinner {
          animation: spin 1s linear infinite;
        }
      `}</style>

      {/* Mobile Top Header */}
      <div className="admin-mobile-header" style={{
        display: 'none',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem',
        background: '#12100e',
        borderBottom: '1px solid var(--border-color)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="btn btn-ghost"
            style={{ padding: '0.5rem' }}
          >
            <Menu size={24} color="var(--gold-primary)" />
          </button>
          <span className="serif-font" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            {homepageSettings?.site_logo_title || 'GOLD SALON'}
          </span>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', fontWeight: 600 }}>YÖNETİCİ PANELİ</span>
      </div>

      {/* Admin Sidebar */}
      <aside 
        className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}
        style={{
          width: '280px',
          background: '#12100e',
          borderRight: '1px solid var(--border-color)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '2.5rem 1.5rem',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 999,
          boxSizing: 'border-box'
        }}
      >
        <div>
          {/* Logo / Brand */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem', padding: '0 0.5rem', position: 'relative' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: 'var(--radius-sm)',
              background: 'linear-gradient(135deg, var(--gold-secondary) 0%, var(--gold-primary) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-dark)',
              overflow: 'hidden'
            }}>
              {homepageSettings?.site_logo_image ? (
                <img src={homepageSettings.site_logo_image} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Scissors size={22} />
              )}
            </div>
            <div>
              <h2 className="serif-font" style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
                {homepageSettings?.site_logo_title || 'GOLD SALON'}
              </h2>
              <span style={{ fontSize: '0.7rem', color: 'var(--gold-primary)', fontWeight: 600 }}>YÖNETİCİ PANELİ</span>
            </div>

            {/* Mobile Close Button */}
            <button 
              className="mobile-close-btn"
              onClick={() => setIsSidebarOpen(false)}
              style={{
                position: 'absolute',
                top: '50%',
                right: '-0.5rem',
                transform: 'translateY(-50%)',
                display: 'none',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <button
              onClick={() => { setActiveTab('APPOINTMENTS'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'APPOINTMENTS' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'APPOINTMENTS' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'APPOINTMENTS' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem'
              }}
            >
              <Calendar size={18} />
              <span>Randevular</span>
            </button>

            <button
              onClick={() => { setActiveTab('USERS'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'USERS' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'USERS' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'USERS' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem'
              }}
            >
              <Users size={18} />
              <span>Kayıtlı Üyeler</span>
            </button>

            <button
              onClick={() => { setActiveTab('SETTINGS'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'SETTINGS' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'SETTINGS' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'SETTINGS' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem'
              }}
            >
              <Settings size={18} />
              <span>Anasayfa Ayarları</span>
            </button>

            <button
              onClick={() => { setActiveTab('EXTENSIONS'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'EXTENSIONS' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'EXTENSIONS' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'EXTENSIONS' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem'
              }}
            >
              <Puzzle size={18} />
              <span>Eklentiler</span>
            </button>

            <button
              onClick={() => { setActiveTab('SERVICES'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'SERVICES' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'SERVICES' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'SERVICES' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem'
              }}
            >
              <Scissors size={18} />
              <span>Hizmetlerimiz</span>
            </button>

            <button
              onClick={() => { setActiveTab('STYLISTS'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'STYLISTS' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'STYLISTS' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'STYLISTS' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem'
              }}
            >
              <Sparkles size={18} />
              <span>Ekibimiz</span>
            </button>

            <button
              onClick={() => { setActiveTab('MESSAGES'); setIsSidebarOpen(false); }}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                padding: '0.85rem 1.25rem',
                backgroundColor: activeTab === 'MESSAGES' ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                borderWidth: '1px',
                borderStyle: 'solid',
                borderColor: activeTab === 'MESSAGES' ? 'var(--gold-primary)' : 'transparent',
                color: activeTab === 'MESSAGES' ? 'var(--gold-primary)' : 'var(--text-secondary)',
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.95rem',
                gap: '0.75rem',
                position: 'relative'
              }}
            >
              <MessageSquare size={18} />
              <span>Mesajlar</span>
              {adminUnreadCount > 0 && (
                <div style={{
                  position: 'absolute',
                  right: '1.25rem',
                  background: 'var(--danger)',
                  color: 'white',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  borderRadius: '50%',
                  minWidth: '18px',
                  height: '18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                  boxSizing: 'border-box'
                }}>
                  {adminUnreadCount}
                </div>
              )}
            </button>
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.75rem' }}>
          <div style={{ padding: '0 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <div>
              <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{currentUser.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{currentUser.email}</p>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'rgba(212, 175, 55, 0.08)',
              border: '1px solid rgba(212, 175, 55, 0.2)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.5rem 0.75rem',
              marginTop: '0.25rem'
            }}>
              <Wallet size={14} color="var(--gold-primary)" />
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOPLAM CİRONUZ</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--gold-primary)' }}>
                  {(currentUser.balance ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL
                </span>
              </div>
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <Link href="/" className="btn btn-secondary" style={{ width: '100%', padding: '0.7rem', fontSize: '0.85rem', gap: '0.5rem' }} onClick={() => setIsSidebarOpen(false)}>
              <Home size={14} />
              <span>Ana Sayfaya Git</span>
            </Link>
            
            <button onClick={() => { logout(); setIsSidebarOpen(false); }} className="btn btn-danger" style={{ width: '100%', padding: '0.7rem', fontSize: '0.85rem', gap: '0.5rem' }}>
              <LogOut size={14} />
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main" style={{ flex: 1, marginLeft: '280px', padding: '3rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem' }}>
          <div>
            <span style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>
              {activeTab === 'APPOINTMENTS' ? 'Rezervasyon Yönetimi' : activeTab === 'USERS' ? 'Üye Yönetimi' : 'Sayfa İçerik Yönetimi'}
            </span>
            <h1 className="serif-font" style={{ fontSize: '2.5rem', marginTop: '0.25rem' }}>
              {activeTab === 'APPOINTMENTS' ? 'Randevular' : activeTab === 'USERS' ? 'Kayıtlı Üyeler' : 'Anasayfa Düzenleme'}
            </h1>
          </div>
        </div>

        {/* APPOINTMENTS TAB CONTENT */}
        {activeTab === 'APPOINTMENTS' && (
          <>
            {/* Quick Statistics Widgets */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.5rem'
            }}>
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>TOPLAM REZERVASYON</span>
                  <Calendar size={18} color="var(--gold-primary)" />
                </div>
                <span style={{ fontSize: '2rem', fontWeight: 700 }}>{totalAppointments}</span>
              </div>
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--gold-primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>ONAY BEKLEYEN</span>
                  <Clock size={18} color="var(--gold-primary)" />
                </div>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--gold-primary)' }}>{pendingCount}</span>
              </div>
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--success)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>ONAYLANAN</span>
                  <CheckCircle2 size={18} color="var(--success)" />
                </div>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>{approvedCount}</span>
              </div>
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--success)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>NET KAZANÇ (CÜZDAN)</span>
                  <Wallet size={18} color="var(--success)" />
                </div>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>
                  {(currentUser?.balance ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL
                </span>
              </div>
              <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', borderLeft: '3px solid var(--gold-primary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>TOPLAM HEDEF CİRO</span>
                  <CreditCard size={18} color="var(--gold-primary)" />
                </div>
                <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--gold-primary)' }}>{estimatedRevenue} TL</span>
              </div>
            </div>

            {/* Filtering and Search Controls */}
            <div className="glass" style={{
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem'
            }}>
              {/* Search Input */}
              <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
                <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="Müşteri, stylist veya kod ara..."
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Filter Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['ALL', 'PENDING', 'APPROVED', 'CANCELLED'].map((filter) => {
                  const labels: Record<string, string> = {
                    ALL: 'Tümü',
                    PENDING: 'Bekleyenler',
                    APPROVED: 'Onaylananlar',
                    CANCELLED: 'İptal Edilenler'
                  };
                  return (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter as any)}
                      className="btn"
                      style={{
                        padding: '0.4rem 1rem',
                        fontSize: '0.85rem',
                        backgroundColor: statusFilter === filter ? 'var(--gold-primary)' : 'rgba(255,255,255,0.02)',
                        color: statusFilter === filter ? 'var(--text-dark)' : 'var(--text-secondary)',
                        borderColor: statusFilter === filter ? 'var(--gold-primary)' : 'var(--border-color)',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      {labels[filter]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Desktop Appointments Table */}
            <div className="glass hidden-mobile" style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212,175,55,0.03)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--gold-primary)' }}>Randevu Kodu</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Müşteri Bilgileri</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Hizmet & Stilist</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Tarih & Saat</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Tutar</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Durum</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, textAlign: 'center' }}>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          Seçilen kriterlere uygun randevu kaydı bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      filteredAppointments.map((app) => {
                        const service = getServiceById(app.serviceId);
                        const stylist = getStylistById(app.stylistId);
                        const isPending = app.status === 'PENDING';
                        const isApproved = app.status === 'APPROVED';

                        return (
                          <tr key={app.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                            <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-muted)' }}>
                              {app.id}
                            </td>
                            <td style={{ padding: '1.25rem 1.5rem' }}>
                              <div style={{ fontWeight: 600 }}>{app.customerName}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{app.customerPhone}</div>
                            </td>
                            <td style={{ padding: '1.25rem 1.5rem' }}>
                              <div style={{ fontWeight: 600 }}>{service?.name}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--gold-secondary)' }}>Stilist: {stylist?.name}</div>
                            </td>
                            <td style={{ padding: '1.25rem 1.5rem' }}>
                              <div style={{ fontWeight: 600 }}>{app.date}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--gold-primary)', fontWeight: 600 }}>{app.timeSlot}</div>
                            </td>
                            <td style={{ padding: '1.25rem 1.5rem' }}>
                              <div style={{ fontWeight: 700, color: 'var(--gold-primary)' }}>{(app.price || service?.price || 0)} TL</div>
                              <span style={{
                                fontSize: '0.75rem',
                                padding: '0.1rem 0.35rem',
                                borderRadius: '4px',
                                backgroundColor: app.paymentMethod === 'Cüzdan' ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.05)',
                                color: app.paymentMethod === 'Cüzdan' ? 'var(--gold-primary)' : 'var(--text-muted)',
                                fontWeight: 600,
                                display: 'inline-block',
                                marginTop: '0.2rem'
                              }}>
                                {app.paymentMethod || 'Nakit'}
                              </span>
                            </td>
                            <td style={{ padding: '1.25rem 1.5rem' }}>
                              <span style={{
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                padding: '0.2rem 0.5rem',
                                borderRadius: '4px',
                                backgroundColor: isPending 
                                  ? 'rgba(212,175,55,0.1)' 
                                  : isApproved 
                                    ? 'rgba(16,185,129,0.1)' 
                                    : app.status === 'COMPLETED'
                                      ? 'rgba(59,130,246,0.1)'
                                      : 'rgba(239,68,68,0.1)',
                                color: isPending 
                                  ? 'var(--gold-primary)' 
                                  : isApproved 
                                    ? 'var(--success)' 
                                    : app.status === 'COMPLETED'
                                      ? '#3b82f6'
                                      : 'var(--danger)'
                              }}>
                                {isPending ? 'BEKLEYEN' : (isApproved ? 'ONAYLI' : (app.status === 'COMPLETED' ? 'TAMAMLANDI' : 'İPTAL'))}
                              </span>
                            </td>
                            <td style={{ padding: '1.25rem 1.5rem' }}>
                              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                                {isPending && (
                                  <>
                                    <button
                                      onClick={() => updateAppointmentStatus(app.id, 'APPROVED')}
                                      className="btn"
                                      style={{
                                        padding: '0.4rem 0.6rem',
                                        backgroundColor: 'rgba(16,185,129,0.15)',
                                        color: 'var(--success)',
                                        border: '1px solid rgba(16,185,129,0.3)',
                                        borderRadius: 'var(--radius-sm)'
                                      }}
                                      title="Randevuyu Onayla"
                                    >
                                      <Check size={14} />
                                    </button>
                                    <button
                                      onClick={() => updateAppointmentStatus(app.id, 'CANCELLED')}
                                      className="btn"
                                      style={{
                                        padding: '0.4rem 0.6rem',
                                        backgroundColor: 'rgba(239,68,68,0.15)',
                                        color: 'var(--danger)',
                                        border: '1px solid rgba(239,68,68,0.3)',
                                        borderRadius: 'var(--radius-sm)'
                                      }}
                                      title="Randevuyu İptal Et"
                                    >
                                      <X size={14} />
                                    </button>
                                  </>
                                )}
                                
                                {isApproved && (
                                  <>
                                    <button
                                      onClick={() => updateAppointmentStatus(app.id, 'COMPLETED')}
                                      className="btn"
                                      style={{
                                        padding: '0.4rem 0.6rem',
                                        backgroundColor: 'rgba(59,130,246,0.15)',
                                        color: '#3b82f6',
                                        border: '1px solid rgba(59,130,246,0.3)',
                                        borderRadius: 'var(--radius-sm)'
                                      }}
                                      title="Tamamlandı Olarak İşaretle"
                                    >
                                      <CheckCircle2 size={14} />
                                    </button>
                                    <button
                                      onClick={() => updateAppointmentStatus(app.id, 'CANCELLED')}
                                      className="btn"
                                      style={{
                                        padding: '0.4rem 0.6rem',
                                        backgroundColor: 'rgba(239,68,68,0.15)',
                                        color: 'var(--danger)',
                                        border: '1px solid rgba(239,68,68,0.3)',
                                        borderRadius: 'var(--radius-sm)'
                                      }}
                                      title="Randevuyu İptal Et"
                                    >
                                      <X size={14} />
                                    </button>
                                  </>
                                )}

                                {app.status === 'COMPLETED' && (
                                  <button
                                    onClick={() => updateAppointmentStatus(app.id, 'APPROVED')}
                                    className="btn"
                                    style={{
                                      padding: '0.4rem 0.8rem',
                                      fontSize: '0.75rem',
                                      backgroundColor: 'rgba(255,255,255,0.05)',
                                      color: 'var(--text-secondary)',
                                      border: '1px solid rgba(255,255,255,0.1)',
                                      borderRadius: 'var(--radius-sm)',
                                      fontWeight: 600
                                    }}
                                    title="Tamamlandı Durumunu Geri Al"
                                  >
                                    Geri Al
                                  </button>
                                )}
                                
                                {app.status === 'CANCELLED' && (
                                  <button
                                    onClick={() => updateAppointmentStatus(app.id, 'PENDING')}
                                    className="btn"
                                    style={{
                                      padding: '0.4rem 0.8rem',
                                      fontSize: '0.75rem',
                                      backgroundColor: 'rgba(212,175,55,0.1)',
                                      color: 'var(--gold-primary)',
                                      borderWidth: '1px',
                                      borderStyle: 'solid',
                                      borderColor: 'rgba(212,175,55,0.3)',
                                      borderRadius: 'var(--radius-sm)',
                                      fontWeight: 600
                                    }}
                                    title="Randevuyu Geri Aktif Et"
                                  >
                                    Geri Al
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Appointments Card List */}
            <div className="visible-mobile" style={{ display: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {filteredAppointments.length === 0 ? (
                  <div className="glass" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Seçilen kriterlere uygun randevu kaydı bulunamadı.
                  </div>
                ) : (
                  filteredAppointments.map((app) => {
                    const service = getServiceById(app.serviceId);
                    const stylist = getStylistById(app.stylistId);
                    const isPending = app.status === 'PENDING';
                    const isApproved = app.status === 'APPROVED';

                    return (
                      <div key={app.id} className="glass" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                          <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--gold-primary)' }}>#{app.id}</span>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            backgroundColor: isPending 
                              ? 'rgba(212,175,55,0.1)' 
                              : isApproved 
                                ? 'rgba(16,185,129,0.1)' 
                                : app.status === 'COMPLETED'
                                  ? 'rgba(59,130,246,0.1)'
                                  : 'rgba(239,68,68,0.1)',
                            color: isPending 
                              ? 'var(--gold-primary)' 
                              : isApproved 
                                ? 'var(--success)' 
                                : app.status === 'COMPLETED'
                                  ? '#3b82f6'
                                  : 'var(--danger)'
                          }}>
                            {isPending ? 'BEKLEYEN' : (isApproved ? 'ONAYLI' : (app.status === 'COMPLETED' ? 'TAMAMLANDI' : 'İPTAL'))}
                          </span>
                        </div>
                        
                        <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                          <div><strong>Müşteri:</strong> {app.customerName}</div>
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><strong>Telefon:</strong> {app.customerPhone}</div>
                          <div><strong>Hizmet:</strong> {service?.name}</div>
                          <div><strong>Stilist:</strong> {stylist?.name}</div>
                          <div><strong>Zaman:</strong> {app.date} @ <span style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>{app.timeSlot}</span></div>
                          <div>
                            <strong>Ücret:</strong> <span style={{ color: 'var(--gold-primary)', fontWeight: 700 }}>{(app.price || service?.price || 0)} TL</span> 
                            <span style={{
                              fontSize: '0.7rem',
                              padding: '0.1rem 0.35rem',
                              borderRadius: '4px',
                              backgroundColor: app.paymentMethod === 'Cüzdan' ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.05)',
                              color: app.paymentMethod === 'Cüzdan' ? 'var(--gold-primary)' : 'var(--text-muted)',
                              fontWeight: 600,
                              marginLeft: '0.5rem',
                              display: 'inline-block'
                            }}>{app.paymentMethod || 'Nakit'}</span>
                          </div>
                          {app.notes && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', background: 'rgba(255,255,255,0.02)', padding: '0.5rem', borderRadius: '4px', marginTop: '0.25rem' }}>
                              <strong>Not:</strong> {app.notes}
                            </div>
                          )}
                        </div>

                        {/* Mobile Actions */}
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem', flexWrap: 'wrap' }}>
                          {isPending && (
                            <>
                              <button 
                                onClick={() => updateAppointmentStatus(app.id, 'APPROVED')}
                                className="btn btn-primary"
                                style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem', minWidth: '100px' }}
                              >
                                Onayla
                              </button>
                              <button 
                                onClick={() => updateAppointmentStatus(app.id, 'CANCELLED')}
                                className="btn btn-danger"
                                style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem', minWidth: '100px' }}
                              >
                                İptal Et
                              </button>
                            </>
                          )}
                          
                          {isApproved && (
                            <>
                              <button 
                                onClick={() => updateAppointmentStatus(app.id, 'COMPLETED')}
                                className="btn btn-primary"
                                style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem', minWidth: '100px', background: 'rgba(59,130,246,0.15)', color: '#3b82f6', borderColor: 'rgba(59,130,246,0.3)' }}
                              >
                                Tamamla
                              </button>
                              <button 
                                onClick={() => updateAppointmentStatus(app.id, 'CANCELLED')}
                                className="btn btn-danger"
                                style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem', minWidth: '100px' }}
                              >
                                İptal Et
                              </button>
                            </>
                          )}

                          {app.status === 'COMPLETED' && (
                            <button 
                              onClick={() => updateAppointmentStatus(app.id, 'APPROVED')}
                              className="btn btn-secondary"
                              style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                            >
                              Onaylıya Geri Al
                            </button>
                          )}

                          {app.status === 'CANCELLED' && (
                            <button 
                              onClick={() => updateAppointmentStatus(app.id, 'PENDING')}
                              className="btn btn-secondary"
                              style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem', borderColor: 'var(--gold-primary)', color: 'var(--gold-primary)' }}
                            >
                              Bekleyene Geri Al
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {/* USERS TAB CONTENT */}
        {activeTab === 'USERS' && (
          <>
            {/* Desktop Users Table */}
            <div className="glass hidden-mobile" style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212,175,55,0.03)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--gold-primary)' }}>Üye Numarası</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>İsim Soyisim</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>E-posta Adresi</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Telefon Numarası</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Kullanıcı Rolü</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Cüzdan Bakiyesi</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, textAlign: 'center' }}>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                        <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--text-muted)' }}>
                          {user.id}
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>
                          {user.name}
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem' }}>
                          {user.email}
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--gold-primary)' }}>
                          {user.phone}
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem' }}>
                          <span style={{
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            backgroundColor: user.role === 'admin' ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.05)',
                            color: user.role === 'admin' ? 'var(--gold-primary)' : 'var(--text-primary)'
                          }}>
                            {user.role === 'admin' ? 'YÖNETİCİ' : 'MÜŞTERİ'}
                          </span>
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {(user.balance || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL
                        </td>
                        <td style={{ padding: '1.25rem 1.5rem', textAlign: 'center' }}>
                          {user.role !== 'admin' && (
                            <button
                              onClick={() => {
                                setEditingBalanceUser(user);
                                setNewBalanceInput((user.balance || 0).toString());
                              }}
                              className="btn"
                              style={{
                                padding: '0.35rem 0.75rem',
                                fontSize: '0.8rem',
                                backgroundColor: 'rgba(212,175,55,0.05)',
                                border: '1px solid rgba(212,175,55,0.15)',
                                borderRadius: 'var(--radius-sm)',
                                color: 'var(--gold-primary)',
                                fontWeight: 600
                              }}
                            >
                              Bakiye Düzenle
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Users Card List */}
            <div className="visible-mobile" style={{ display: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {users.map((user) => (
                  <div key={user.id} className="glass" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Üye ID: {user.id}</span>
                      <span style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        padding: '0.2rem 0.5rem',
                        borderRadius: '4px',
                        backgroundColor: user.role === 'admin' ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.05)',
                        color: user.role === 'admin' ? 'var(--gold-primary)' : 'var(--text-primary)'
                      }}>
                        {user.role === 'admin' ? 'YÖNETİCİ' : 'MÜŞTERİ'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div><strong>İsim:</strong> {user.name}</div>
                      <div><strong>E-posta:</strong> {user.email}</div>
                      <div><strong>Telefon:</strong> {user.phone}</div>
                      <div><strong>Cüzdan Bakiyesi:</strong> <span style={{ color: 'var(--success)', fontWeight: 600 }}>{(user.balance ?? 0).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} TL</span></div>
                    </div>
                    
                    {/* Balance edit action */}
                    {user.role !== 'admin' && (
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                        <button
                          onClick={() => {
                            setEditingBalanceUser(user);
                            setNewBalanceInput((user.balance || 0).toString());
                          }}
                          className="btn btn-secondary"
                          style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                        >
                          Bakiye Düzenle
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* SETTINGS TAB CONTENT */}
        {activeTab === 'SETTINGS' && (
          <div className="settings-grid" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem', alignItems: 'start' }}>
            {/* Sub Tabs */}
            <div className="glass" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
              {[
                { id: 'GENERAL', label: 'Genel (Logo & Başlık)' },
                { id: 'HERO', label: 'Giriş (Hero) Bölümü' },
                { id: 'HEADERS', label: 'Bölüm Başlıkları' },
                { id: 'FEATURES', label: 'Neden Biz? (Özellikler)' },
                { id: 'CONTACT', label: 'İletişim & Konum' }
              ].map((subTab) => (
                <button
                  key={subTab.id}
                  onClick={() => setSettingsActiveSubTab(subTab.id as any)}
                  className="btn"
                  style={{
                    justifyContent: 'flex-start',
                    padding: '0.75rem 1rem',
                    backgroundColor: settingsActiveSubTab === subTab.id ? 'rgba(212, 175, 55, 0.08)' : 'transparent',
                    borderWidth: '1px',
                    borderStyle: 'solid',
                    borderColor: settingsActiveSubTab === subTab.id ? 'var(--gold-primary)' : 'transparent',
                    color: settingsActiveSubTab === subTab.id ? 'var(--gold-primary)' : 'var(--text-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)'
                  }}
                >
                  {subTab.label}
                </button>
              ))}
            </div>

            {/* Sub Tab Form */}
            <div className="glass" style={{ padding: '2.5rem', borderRadius: 'var(--radius-lg)' }}>
              {editorSettings ? (
                <form onSubmit={handleSaveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                  {saveStatus && (
                    <div style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: saveStatus.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: `1px solid ${saveStatus.success ? 'var(--success)' : 'var(--danger)'}`,
                      color: saveStatus.success ? 'var(--success)' : 'var(--danger)',
                      fontSize: '0.9rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      {saveStatus.success ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                      <span>{saveStatus.message}</span>
                    </div>
                  )}

                  {/* GENERAL Sub-tab */}
                  {settingsActiveSubTab === 'GENERAL' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Site Logo / Başlık Metni</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editorSettings.site_logo_title || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, site_logo_title: e.target.value })}
                        />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                          Hem admin panelinde hem de ana sayfa navigasyon barında görünecek olan marka ismidir.
                        </span>
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Logo Görsel Linki (URL)</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Örn: https://.../resim.png"
                          value={editorSettings.site_logo_image || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, site_logo_image: e.target.value })}
                        />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                          Logonun solunda yer alacak görselin linki. Boş bırakırsanız varsayılan altın makas ikonu gösterilir.
                        </span>
                      </div>

                      {editorSettings.site_logo_image && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Logo Önizleme:</span>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: 'var(--radius-sm)',
                            overflow: 'hidden',
                            background: 'linear-gradient(135deg, var(--gold-secondary) 0%, var(--gold-primary) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            <img src={editorSettings.site_logo_image} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        </div>
                      )}


                    </div>
                  )}

                  {/* HERO Sub-tab */}
                  {settingsActiveSubTab === 'HERO' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Üst Başlık (Subtitle)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.hero_subtitle || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, hero_subtitle: e.target.value })}
                          />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Kuruluş Yılı (Est.)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.hero_est_year || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, hero_est_year: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Ana Başlık (Title)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editorSettings.hero_title || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, hero_title: e.target.value })}
                        />
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Açıklama Metni (Description)</label>
                        <textarea
                          className="form-input"
                          style={{ minHeight: '100px', resize: 'vertical' }}
                          value={editorSettings.hero_description || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, hero_description: e.target.value })}
                        />
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Arka Plan Görseli (Base Image URL)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editorSettings.hero_image_base || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, hero_image_base: e.target.value })}
                        />
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Üst Üste Binen Görsel (Floating Image URL)</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editorSettings.hero_image_floating || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, hero_image_floating: e.target.value })}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Puanlama Etiketi (Rating Label)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.hero_rating_label || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, hero_rating_label: e.target.value })}
                          />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Puanlama Açıklaması (Rating Desc)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.hero_rating_desc || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, hero_rating_desc: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* HEADERS Sub-tab */}
                  {settingsActiveSubTab === 'HEADERS' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                      {/* Services Headers */}
                      <div>
                        <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                          Hizmetler Bölümü Başlıkları
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label">Üst Başlık (Subtitle)</label>
                              <input
                                type="text"
                                className="form-input"
                                value={editorSettings.services_subtitle || ''}
                                onChange={(e) => setEditorSettings({ ...editorSettings, services_subtitle: e.target.value })}
                              />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label">Ana Başlık (Title)</label>
                              <input
                                type="text"
                                className="form-input"
                                value={editorSettings.services_title || ''}
                                onChange={(e) => setEditorSettings({ ...editorSettings, services_title: e.target.value })}
                              />
                            </div>
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Açıklama (Description)</label>
                            <textarea
                              className="form-input"
                              style={{ minHeight: '80px', resize: 'vertical' }}
                              value={editorSettings.services_description || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, services_description: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Stylists Headers */}
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem' }}>
                        <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
                          Ustalarımız (Ekip) Bölümü Başlıkları
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label">Üst Başlık (Subtitle)</label>
                              <input
                                type="text"
                                className="form-input"
                                value={editorSettings.stylists_subtitle || ''}
                                onChange={(e) => setEditorSettings({ ...editorSettings, stylists_subtitle: e.target.value })}
                              />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label">Ana Başlık (Title)</label>
                              <input
                                type="text"
                                className="form-input"
                                value={editorSettings.stylists_title || ''}
                                onChange={(e) => setEditorSettings({ ...editorSettings, stylists_title: e.target.value })}
                              />
                            </div>
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Açıklama (Description)</label>
                            <textarea
                              className="form-input"
                              style={{ minHeight: '80px', resize: 'vertical' }}
                              value={editorSettings.stylists_description || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, stylists_description: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FEATURES Sub-tab */}
                  {settingsActiveSubTab === 'FEATURES' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                      <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                        Neden Biz? (Özellikler) Kartları
                      </h3>

                      {[0, 1, 2].map((i) => {
                        let feature = { title: '', description: '', icon: 'Award' };
                        try {
                          const list = JSON.parse(editorSettings.features_json);
                          if (list[i]) feature = list[i];
                        } catch (err) {}

                        return (
                          <div key={i} className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(212,175,55,0.1)', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            <h4 className="serif-font" style={{ fontSize: '1.1rem', color: 'var(--gold-secondary)' }}>Kart #{i + 1}</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                              <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Kart Başlığı</label>
                                <input
                                  type="text"
                                  className="form-input"
                                  value={feature.title}
                                  onChange={(e) => handleFeatureChange(i, 'title', e.target.value)}
                                />
                              </div>
                              <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label">Simge (Icon)</label>
                                <select
                                  className="form-input"
                                  value={feature.icon}
                                  style={{ background: '#141210', color: '#f5f5f4', border: '1px solid var(--border-color)' }}
                                  onChange={(e) => handleFeatureChange(i, 'icon', e.target.value)}
                                >
                                  <option value="Shield">Kalkan (Shield)</option>
                                  <option value="Award">Ödül (Award)</option>
                                  <option value="Heart">Kalp (Heart)</option>
                                </select>
                              </div>
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label">Açıklama</label>
                              <textarea
                                className="form-input"
                                style={{ minHeight: '60px', resize: 'vertical' }}
                                value={feature.description}
                                onChange={(e) => handleFeatureChange(i, 'description', e.target.value)}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* CONTACT Sub-tab */}
                  {settingsActiveSubTab === 'CONTACT' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Üst Başlık (Subtitle)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.contact_subtitle || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, contact_subtitle: e.target.value })}
                          />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Ana Başlık (Title)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.contact_title || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, contact_title: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Açıklama (Description)</label>
                        <textarea
                          className="form-input"
                          style={{ minHeight: '80px', resize: 'vertical' }}
                          value={editorSettings.contact_description || ''}
                          onChange={(e) => setEditorSettings({ ...editorSettings, contact_description: e.target.value })}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Telefon Numarası</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.contact_phone || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, contact_phone: e.target.value })}
                          />
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Açıklama / Adres</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.contact_address || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, contact_address: e.target.value })}
                          />
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <h4 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-secondary)' }}>Çalışma Saatleri</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem' }}>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Hafta İçi (Pzt-Cum)</label>
                            <input
                              type="text"
                              className="form-input"
                              value={editorSettings.hours_weekdays || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, hours_weekdays: e.target.value })}
                            />
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Cumartesi</label>
                            <input
                              type="text"
                              className="form-input"
                              value={editorSettings.hours_saturday || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, hours_saturday: e.target.value })}
                            />
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Pazar</label>
                            <input
                              type="text"
                              className="form-input"
                              value={editorSettings.hours_sunday || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, hours_sunday: e.target.value })}
                            />
                          </div>
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <h4 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-secondary)' }}>Harita Görünüm Bilgileri</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Harita Başlığı</label>
                            <input
                              type="text"
                              className="form-input"
                              value={editorSettings.contact_map_title || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, contact_map_title: e.target.value })}
                            />
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label">Harita Açıklaması</label>
                            <input
                              type="text"
                              className="form-input"
                              value={editorSettings.contact_map_text || ''}
                              onChange={(e) => setEditorSettings({ ...editorSettings, contact_map_text: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="form-group" style={{ margin: 0 }}>
                          <label className="form-label">Google Harita URL (Giriş)</label>
                          <input
                            type="text"
                            className="form-input"
                            value={editorSettings.contact_map_url || ''}
                            onChange={(e) => setEditorSettings({ ...editorSettings, contact_map_url: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Save Button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', marginTop: '1rem' }}>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="btn btn-primary"
                      style={{ padding: '0.85rem 2rem', gap: '0.5rem', fontSize: '0.95rem' }}
                    >
                      {isSaving ? (
                        <>
                          <RefreshCw className="spinner" size={16} />
                          <span>Kaydediliyor...</span>
                        </>
                      ) : (
                        <span>Değişiklikleri Kaydet</span>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                  Yükleniyor...
                </div>
              )}
            </div>
          </div>
        )}

        {/* EXTENSIONS (EKLENTILER) TAB CONTENT */}
        {activeTab === 'EXTENSIONS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div>
              <h2 className="serif-font" style={{ fontSize: '1.75rem', margin: 0, color: 'var(--gold-primary)', letterSpacing: '0.02em' }}>Eklenti & Modül Yönetimi</h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>Sistem özelliklerini tek tıklamayla aktif veya pasif hale getirebilirsiniz.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: '1.5rem' }}>
              
              {/* Wallet Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <Wallet size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_wallet_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_wallet_active !== 0 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_wallet_active');
                        try {
                          await updateHomepageSettings({ is_wallet_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_wallet_active !== 0 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_wallet_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_wallet_active !== 0 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_wallet_active !== 0 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Cüzdan & Bakiye Modülü</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Müşterilerin dijital cüzdanlarını görmesini, bakiye yüklemesini ve rezervasyon ödemelerinde cüzdan bakiyesini kullanabilmesini sağlar.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_wallet_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_wallet_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }} />
                  <span>{homepageSettings?.is_wallet_active !== 0 ? 'Aktif' : 'Pasif'}</span>
                </div>
              </div>

              {/* Chat Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <MessageSquare size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_chat_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_chat_active !== 0 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_chat_active');
                        try {
                          await updateHomepageSettings({ is_chat_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_chat_active !== 0 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_chat_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_chat_active !== 0 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_chat_active !== 0 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Canlı Sohbet Modülü</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Müşteri arayüzünde sağ altta canlı destek sohbet balonunun gösterilmesini ve admin ile müşteriler arasındaki mesajlaşmayı yönetir.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_chat_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_chat_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }} />
                  <span>{homepageSettings?.is_chat_active !== 0 ? 'Aktif' : 'Pasif'}</span>
                </div>
              </div>

              {/* Rating Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <Star size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_rating_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_rating_active !== 0 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_rating_active');
                        try {
                          await updateHomepageSettings({ is_rating_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_rating_active !== 0 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_rating_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_rating_active !== 0 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_rating_active !== 0 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Değerlendirme & Puan Modülü</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Ekip üyelerinin (stilistler) aldığı müşteri puanlarını ve değerlendirme yıldızlarını ana sayfada ve rezervasyon sayfasında gösterir.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_rating_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_rating_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }} />
                  <span>{homepageSettings?.is_rating_active !== 0 ? 'Aktif' : 'Pasif'}</span>
                </div>
              </div>

              {/* Booking Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <Calendar size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_booking_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_booking_active !== 0 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_booking_active');
                        try {
                          await updateHomepageSettings({ is_booking_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_booking_active !== 0 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_booking_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_booking_active !== 0 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_booking_active !== 0 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Randevu Alma Modülü</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Müşterilerin online randevu alma sistemini kullanabilmesini kontrol eder. Pasif edilirse müşterilere bilgilendirme mesajı gösterilir.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_booking_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_booking_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }} />
                  <span>{homepageSettings?.is_booking_active !== 0 ? 'Aktif' : 'Pasif'}</span>
                </div>
              </div>

              {/* Holiday Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <ShieldAlert size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_holiday_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_holiday_active === 1 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_holiday_active');
                        try {
                          await updateHomepageSettings({ is_holiday_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_holiday_active === 1 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_holiday_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_holiday_active === 1 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_holiday_active === 1 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Hafta Sonu / Tatil Modu</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Aktif edilirse siteye giren müşterileri şık bir "Bugün Kapalıyız / Tatildeyiz" bilgilendirme sayfası karşılar ve mesajlaşma dahil tüm iletişim engellenir.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_holiday_active === 1 ? 'var(--danger)' : 'var(--text-muted)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_holiday_active === 1 ? 'var(--danger)' : 'var(--text-muted)' }} />
                  <span>{homepageSettings?.is_holiday_active === 1 ? 'Tatilde / Kapalı' : 'Normal Çalışma'}</span>
                </div>
              </div>

              {/* Sitemap Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <Award size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_sitemap_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_sitemap_active !== 0 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_sitemap_active');
                        try {
                          await updateHomepageSettings({ is_sitemap_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_sitemap_active !== 0 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_sitemap_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_sitemap_active !== 0 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_sitemap_active !== 0 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Sitemap (SEO) Modülü</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Arama motorlarının siteyi kolayca indexlemesi için sitemap.xml dosyasını oluşturur. Tatil modu bu modülü asla etkilemez.
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_sitemap_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_sitemap_active !== 0 ? 'var(--success)' : 'var(--text-muted)' }} />
                  <span>{homepageSettings?.is_sitemap_active !== 0 ? 'Aktif (xml yayında)' : 'Pasif'}</span>
                </div>
              </div>

              {/* SMTP Mail Module */}
              <div className="glass" style={{ padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                      <Mail size={24} />
                    </div>
                    {/* Toggle Slider */}
                    <button
                      type="button"
                      disabled={savingModule === 'is_smtp_active'}
                      onClick={async () => {
                        const curVal = homepageSettings?.is_smtp_active === 1 ? 1 : 0;
                        const newVal = curVal === 1 ? 0 : 1;
                        setSavingModule('is_smtp_active');
                        try {
                          await updateHomepageSettings({ is_smtp_active: newVal });
                        } catch (e) {
                          alert('Hata oluştu.');
                        } finally {
                          setSavingModule(null);
                        }
                      }}
                      style={{
                        width: '50px',
                        height: '26px',
                        borderRadius: '13px',
                        background: homepageSettings?.is_smtp_active === 1 ? 'var(--gold-primary)' : 'rgba(255,255,255,0.1)',
                        border: 'none',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background-color 0.2s',
                        display: 'flex',
                        alignItems: 'center',
                        opacity: savingModule === 'is_smtp_active' ? 0.6 : 1
                      }}
                    >
                      <span style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: homepageSettings?.is_smtp_active === 1 ? '#0a0908' : '#fff',
                        position: 'absolute',
                        left: homepageSettings?.is_smtp_active === 1 ? '27px' : '3px',
                        transition: 'left 0.2s, background-color 0.2s'
                      }} />
                    </button>
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>SMTP E-Posta Modülü</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5', margin: 0 }}>
                    Şifre sıfırlama mailleri, üyelik bilgilendirmeleri ve toplu kampanya e-postaları göndermek için kendi sunucu bilgilerinizi kullanın.
                  </p>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: homepageSettings?.is_smtp_active === 1 ? 'var(--success)' : 'var(--text-muted)' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: homepageSettings?.is_smtp_active === 1 ? 'var(--success)' : 'var(--text-muted)' }} />
                      <span>{homepageSettings?.is_smtp_active === 1 ? 'Aktif' : 'Pasif'}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsSmtpConfigOpen(!isSmtpConfigOpen)}
                      className="btn"
                      style={{ 
                        padding: '0.35rem 0.75rem', 
                        fontSize: '0.75rem', 
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer'
                      }}
                    >
                      {isSmtpConfigOpen ? 'Kapat' : 'Yapılandır'}
                    </button>
                  </div>

                  {isSmtpConfigOpen && (
                    <form onSubmit={handleSaveSmtpSettings} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>SMTP Host</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          value={smtpHost} 
                          onChange={(e) => setSmtpHost(e.target.value)} 
                          placeholder="mail.alanadiniz.com"
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                          required
                        />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>SMTP Port</label>
                        <input 
                          type="number" 
                          className="form-input" 
                          value={smtpPort} 
                          onChange={(e) => setSmtpPort(Number(e.target.value))} 
                          placeholder="587 veya 465"
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                          required
                        />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Kullanıcı Adı (E-posta)</label>
                        <input 
                          type="email" 
                          className="form-input" 
                          value={smtpUser} 
                          onChange={(e) => setSmtpUser(e.target.value)} 
                          placeholder="info@alanadiniz.com"
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                          required
                        />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Şifre</label>
                        <input 
                          type="password" 
                          className="form-input" 
                          value={smtpPass} 
                          onChange={(e) => setSmtpPass(e.target.value)} 
                          placeholder="E-posta şifreniz"
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                          required
                        />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Gönderen E-posta Başlığı (From)</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          value={smtpFrom} 
                          onChange={(e) => setSmtpFrom(e.target.value)} 
                          placeholder='"Gold Salon" <info@alanadiniz.com>'
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', padding: '0.5rem', fontSize: '0.8rem', borderRadius: 'var(--radius-sm)', marginTop: '0.25rem' }}
                        disabled={isSavingSmtp}
                      >
                        {isSavingSmtp ? 'Kaydediliyor...' : 'SMTP Ayarlarını Kaydet'}
                      </button>
                    </form>
                  )}
                </div>
              </div>

            </div>

            {/* Campaign Mail Panel (Only visible if SMTP is active) */}
            {homepageSettings?.is_smtp_active === 1 && (
              <div className="glass" style={{ padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', marginTop: '2rem' }}>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                  <h3 className="serif-font" style={{ fontSize: '1.4rem', margin: 0, color: 'var(--gold-primary)' }}>Toplu E-Posta / Kampanya Gönderimi</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>
                    Kayıtlı tüm müşterilerinize toplu e-posta gönderimi yapın. İçerikte <code>{'{ad}'}</code> kullanarak kişiselleştirme yapabilirsiniz.
                  </p>
                </div>

                <form onSubmit={handleSendCampaignEmail} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  {campaignResult && (
                    <div style={{
                      backgroundColor: campaignResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: campaignResult.success ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(239, 68, 68, 0.25)',
                      color: campaignResult.success ? 'var(--success)' : 'var(--danger)',
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.9rem'
                    }}>
                      {campaignResult.message}
                    </div>
                  )}

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">E-Posta Konusu (Subject)</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={campaignSubject} 
                      onChange={(e) => setCampaignSubject(e.target.value)} 
                      placeholder="Yeni Sezon Fırsatları & Kampanyalar!"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">E-Posta İçeriği (HTML formatında yazabilirsiniz)</label>
                    <textarea 
                      className="form-input" 
                      rows={6}
                      value={campaignContent} 
                      onChange={(e) => setCampaignContent(e.target.value)} 
                      placeholder="Merhaba {ad}, salonumuzda bu aya özel tüm saç kesim işlemlerinde %20 indirim sizleri bekliyor..."
                      style={{ resize: 'vertical', minHeight: '120px', fontFamily: 'inherit' }}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ padding: '0.75rem 1.5rem', alignSelf: 'flex-start' }}
                    disabled={isSendingCampaign || !campaignSubject || !campaignContent}
                  >
                    {isSendingCampaign ? 'Gönderiliyor...' : 'Tüm Üyelere Gönder'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* SERVICES TAB CONTENT */}
        {activeTab === 'SERVICES' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 className="serif-font" style={{ fontSize: '1.75rem', margin: 0, color: 'var(--gold-primary)', letterSpacing: '0.02em' }}>Hizmet Yönetimi</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>Salonumuzda sunulan hizmet listesini güncelleyebilir, yeni hizmetler ekleyebilirsiniz.</p>
              </div>
              <button 
                onClick={() => handleOpenServiceModal()}
                className="btn btn-primary"
                style={{ padding: '0.85rem 1.75rem', fontSize: '0.9rem', gap: '0.5rem', fontWeight: 600 }}
              >
                <span>+ Yeni Hizmet Ekle</span>
              </button>
            </div>

            {/* Desktop Services Table */}
            <div className="glass hidden-mobile" style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212,175,55,0.03)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--gold-primary)' }}>Hizmet Adı</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Kategori</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Süre</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Fiyat</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Açıklama</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, textAlign: 'center' }}>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          Kayıtlı hizmet bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      services.map((srv) => (
                        <tr key={srv.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                          <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>
                            {srv.name}
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem' }}>
                            <span style={{
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              backgroundColor: 'rgba(255,255,255,0.05)',
                              color: 'var(--text-secondary)'
                            }}>
                              {srv.category === 'HAIR' ? 'SAÇ' : (srv.category === 'BEARD' ? 'SAKAL' : (srv.category === 'CARE' ? 'CİLT/BAKIM' : 'BOYAMA/ŞEKİL'))}
                            </span>
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-secondary)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <Clock size={14} style={{ color: 'var(--gold-primary)' }} />
                              <span>{srv.duration} dk</span>
                            </div>
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem', fontWeight: 700, color: 'var(--gold-primary)' }}>
                            {srv.price} TL
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', maxWidth: '280px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {srv.description}
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenServiceModal(srv)}
                                className="btn"
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  fontSize: '0.8rem',
                                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                                  borderWidth: '1px',
                                  borderStyle: 'solid',
                                  borderColor: 'rgba(255,255,255,0.1)',
                                  borderRadius: 'var(--radius-sm)',
                                  color: 'var(--text-primary)'
                                }}
                              >
                                Düzenle
                              </button>
                              <button
                                onClick={() => handleDeleteService(srv.id)}
                                className="btn"
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  fontSize: '0.8rem',
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  borderWidth: '1px',
                                  borderStyle: 'solid',
                                  borderColor: 'rgba(239, 68, 68, 0.2)',
                                  borderRadius: 'var(--radius-sm)',
                                  color: 'var(--danger)'
                                }}
                              >
                                Sil
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Services Card List */}
            <div className="visible-mobile" style={{ display: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {services.length === 0 ? (
                  <div className="glass" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Kayıtlı hizmet bulunamadı.
                  </div>
                ) : (
                  services.map((srv) => (
                    <div key={srv.id} className="glass" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{srv.name}</span>
                        <span style={{
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          padding: '0.25rem 0.5rem',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          color: 'var(--text-secondary)'
                        }}>
                          {srv.category === 'HAIR' ? 'SAÇ Kesimi' : (srv.category === 'BEARD' ? 'SAKAL Tasarımı' : (srv.category === 'CARE' ? 'BAKIM' : 'ŞEKİLLENDİRME'))}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <div><strong>Süre:</strong> {srv.duration} Dakika</div>
                        <div><strong>Fiyat:</strong> <span style={{ color: 'var(--gold-primary)', fontWeight: 600 }}>{srv.price} TL</span></div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}><strong>Açıklama:</strong> {srv.description}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                        <button 
                          onClick={() => handleOpenServiceModal(srv)}
                          className="btn btn-secondary"
                          style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                        >
                          Düzenle
                        </button>
                        <button 
                          onClick={() => handleDeleteService(srv.id)}
                          className="btn btn-danger"
                          style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* STYLISTS TAB CONTENT */}
        {activeTab === 'STYLISTS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 className="serif-font" style={{ fontSize: '1.75rem', margin: 0, color: 'var(--gold-primary)', letterSpacing: '0.02em' }}>Ekip Yönetimi</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>Salonumuzda çalışan stilist / usta kadrosunu yönetebilir, yeni ekip üyeleri tanımlayabilirsiniz.</p>
              </div>
              <button 
                onClick={() => handleOpenStylistModal()}
                className="btn btn-primary"
                style={{ padding: '0.85rem 1.75rem', fontSize: '0.9rem', gap: '0.5rem', fontWeight: 600 }}
              >
                <span>+ Yeni Ekip Üyesi Ekle</span>
              </button>
            </div>

            {/* Desktop Stylists Table */}
            <div className="glass hidden-mobile" style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212,175,55,0.03)', borderBottom: '1px solid var(--border-color)' }}>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--gold-primary)' }}>Ekip Üyesi</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Uzmanlık Alanı</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Müşteri Puanı</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>Kartela Rengi (Gradient)</th>
                      <th style={{ padding: '1.25rem 1.5rem', fontWeight: 600, textAlign: 'center' }}>İşlemler</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stylists.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                          Kayıtlı ekip üyesi bulunamadı.
                        </td>
                      </tr>
                    ) : (
                      stylists.map((st) => (
                        <tr key={st.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)'} onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                          <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: st.image ? 'none' : (st.gradient || 'linear-gradient(135deg, #1f2937, #d4af37)'),
                                border: '1px solid rgba(255,255,255,0.1)',
                                overflow: 'hidden',
                                display: 'flex',
                                alignItems: 'center',
                                justifyItems: 'center',
                                justifyContent: 'center'
                              }}>
                                {st.image && (
                                  <img src={st.image} alt={st.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                )}
                              </div>
                              <span>{st.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem', color: 'var(--text-secondary)' }}>
                            {st.specialty}
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem', fontWeight: 600, color: 'var(--gold-primary)' }}>
                            ★ {st.rating.toFixed(1)}
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {st.gradient}
                          </td>
                          <td style={{ padding: '1.25rem 1.5rem' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleOpenStylistModal(st)}
                                className="btn"
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  fontSize: '0.8rem',
                                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                                  borderWidth: '1px',
                                  borderStyle: 'solid',
                                  borderColor: 'rgba(255,255,255,0.1)',
                                  borderRadius: 'var(--radius-sm)',
                                  color: 'var(--text-primary)'
                                }}
                              >
                                Düzenle
                              </button>
                              <button
                                onClick={() => handleDeleteStylist(st.id)}
                                className="btn"
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  fontSize: '0.8rem',
                                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                  borderWidth: '1px',
                                  borderStyle: 'solid',
                                  borderColor: 'rgba(239, 68, 68, 0.2)',
                                  borderRadius: 'var(--radius-sm)',
                                  color: 'var(--danger)'
                                }}
                              >
                                Sil
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Stylists Card List */}
            <div className="visible-mobile" style={{ display: 'none' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {stylists.length === 0 ? (
                  <div className="glass" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Kayıtlı ekip üyesi bulunamadı.
                  </div>
                ) : (
                  stylists.map((st) => (
                    <div key={st.id} className="glass" style={{ padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: st.image ? 'none' : (st.gradient || 'linear-gradient(135deg, #1f2937, #d4af37)'),
                          border: '1px solid rgba(255,255,255,0.1)',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {st.image && (
                            <img src={st.image} alt={st.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{st.name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--gold-primary)' }}>{st.specialty}</span>
                        </div>
                      </div>
                      <div style={{ fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <strong>Müşteri Puanı:</strong>
                          <Star size={14} fill="var(--gold-primary)" color="var(--gold-primary)'" />
                          <span>{st.rating.toFixed(1)} / 5.0</span>
                        </div>
                        <div><strong>Kartela Rengi:</strong> <code style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{st.gradient}</code></div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '0.75rem' }}>
                        <button 
                          onClick={() => handleOpenStylistModal(st)}
                          className="btn btn-secondary"
                          style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                        >
                          Düzenle
                        </button>
                        <button 
                          onClick={() => handleDeleteStylist(st.id)}
                          className="btn btn-danger"
                          style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* MESSAGES TAB CONTENT */}
        {activeTab === 'MESSAGES' && (
          <div className="chat-layout" style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 12rem)', minHeight: '550px' }}>
            {/* Conversations List Panel */}
            <div className={`glass chat-conversations-list ${activeChatUserId ? 'hidden-mobile' : 'visible-mobile'}`} style={{ width: '320px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-color)' }}>
                <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--gold-primary)', margin: 0 }}>Konuşmalar</h3>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
                {(() => {
                  const uniqueUserIds = Array.from(new Set(messages ? messages.map(msg => 
                    msg.senderId === 'admin' ? msg.receiverId : msg.senderId
                  ) : []));

                  const chatUsers = uniqueUserIds
                    .map(id => users.find(u => u.id === id))
                    .filter((u): u is User => !!u && u.id !== 'admin');

                  if (chatUsers.length === 0) {
                    return (
                      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        Henüz aktif bir mesajlaşma bulunmamaktadır.
                      </div>
                    );
                  }

                  return chatUsers.map(user => {
                    const userMsgs = messages ? messages.filter(
                      msg => (msg.senderId === user.id && msg.receiverId === 'admin') ||
                             (msg.senderId === 'admin' && msg.receiverId === user.id)
                    ) : [];
                    const lastMsg = userMsgs[userMsgs.length - 1];

                    const userUnread = userMsgs.filter(
                      msg => msg.senderId === user.id && msg.receiverId === 'admin' && msg.isRead === 0
                    ).length;

                    const isSelected = activeChatUserId === user.id;

                    return (
                      <div
                        key={user.id}
                        onClick={() => setActiveChatUserId(user.id)}
                        style={{
                          padding: '1rem 1.25rem',
                          borderBottom: '1px solid rgba(255,255,255,0.02)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.05)' : 'transparent',
                          transition: 'background var(--transition-fast)'
                        }}
                        onMouseEnter={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.01)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden', flex: 1 }}>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'rgba(212,175,55,0.05)',
                            border: '1px solid rgba(212,175,55,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--gold-primary)',
                            fontWeight: 'bold',
                            flexShrink: 0
                          }}>
                            {user.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div style={{ overflow: 'hidden', flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem' }}>
                              <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                                {user.name}
                              </h4>
                              {lastMsg && (
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                                  {new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>
                            <p style={{
                              margin: '0.2rem 0 0 0',
                              fontSize: '0.8rem',
                              color: userUnread > 0 ? 'var(--text-primary)' : 'var(--text-muted)',
                              fontWeight: userUnread > 0 ? 600 : 400,
                              textOverflow: 'ellipsis',
                              overflow: 'hidden',
                              whiteSpace: 'nowrap'
                            }}>
                              {lastMsg ? lastMsg.text : 'Mesaj bulunmuyor'}
                            </p>
                          </div>
                        </div>

                        {userUnread > 0 && (
                          <div style={{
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
                            flexShrink: 0
                          }}>
                            {userUnread}
                          </div>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Chat Pane */}
            <div className={`glass chat-pane ${activeChatUserId ? 'visible-mobile' : 'hidden-mobile'}`} style={{ flex: 1, borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {activeChatUserId ? (
                (() => {
                  const activeUser = users.find(u => u.id === activeChatUserId);
                  const activeUserMsgs = messages ? messages.filter(
                    msg => (msg.senderId === activeChatUserId && msg.receiverId === 'admin') ||
                           (msg.senderId === 'admin' && msg.receiverId === activeChatUserId)
                  ) : [];

                  return (
                    <>
                      {/* Active Chat Header */}
                      <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(212,175,55,0.01)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <button
                            type="button"
                            onClick={() => setActiveChatUserId(null)}
                            className="btn btn-ghost visible-mobile"
                            style={{ display: 'none', padding: '0.5rem', marginRight: '0.25rem' }}
                          >
                            <ChevronLeft size={20} color="var(--gold-primary)" />
                          </button>
                          <div>
                            <h3 className="serif-font" style={{ fontSize: '1.25rem', color: 'var(--text-primary)', margin: 0 }}>{activeUser?.name}</h3>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{activeUser?.phone} | {activeUser?.email}</span>
                          </div>
                        </div>
                      </div>

                      {/* Active Chat Body */}
                      <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', background: 'rgba(10,9,8,0.2)' }}>
                        {activeUserMsgs.map(msg => {
                          const isAdmin = msg.senderId === 'admin';
                          return (
                            <div
                              key={msg.id}
                              style={{
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: isAdmin ? 'flex-end' : 'flex-start',
                                maxWidth: '75%',
                                alignSelf: isAdmin ? 'flex-end' : 'flex-start'
                              }}
                            >
                              {!isAdmin && (
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.2rem', padding: '0 0.25rem' }}>
                                  {activeUser?.name || 'Müşteri'}
                                </span>
                              )}
                              <div style={{
                                padding: '0.75rem 1.15rem',
                                borderRadius: 'var(--radius-md)',
                                borderTopLeftRadius: isAdmin ? 'var(--radius-md)' : 0,
                                borderTopRightRadius: isAdmin ? 0 : 'var(--radius-md)',
                                backgroundColor: isAdmin ? 'rgba(212,175,55,0.1)' : 'rgba(255,255,255,0.03)',
                                border: `1px solid ${isAdmin ? 'rgba(212,175,55,0.15)' : 'rgba(255,255,255,0.06)'}`,
                                color: 'var(--text-primary)',
                                fontSize: '0.9rem',
                                lineHeight: '1.5',
                                wordBreak: 'break-word'
                              }}>
                                {msg.text}
                              </div>
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', padding: '0 0.25rem' }}>
                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          );
                        })}
                        <div ref={chatEndRef} />
                      </div>

                      {/* Active Chat Input */}
                      <form onSubmit={handleAdminSend} style={{ padding: '1.25rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.75rem', background: '#12100e' }}>
                        <input
                          type="text"
                          placeholder="Müşteriye cevap yazın..."
                          className="form-input"
                          style={{
                            margin: 0,
                            background: '#181613',
                            border: '1px solid var(--border-color)',
                            color: 'var(--text-primary)',
                            fontSize: '0.9rem',
                            padding: '0.75rem 1rem'
                          }}
                          value={chatInputText}
                          onChange={(e) => setChatInputText(e.target.value)}
                        />
                        <button
                          type="submit"
                          disabled={!chatInputText.trim() || chatSending}
                          className="btn btn-primary"
                          style={{
                            padding: '0 1.25rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontWeight: 600,
                            borderRadius: 'var(--radius-sm)',
                            flexShrink: 0
                          }}
                        >
                          <Send size={16} />
                          <span>Gönder</span>
                        </button>
                      </form>
                    </>
                  );
                })()
              ) : (
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', gap: '1rem', padding: '2rem', textAlign: 'center' }}>
                  <div style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid rgba(255,255,255,0.03)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)'
                  }}>
                    <MessageSquare size={32} />
                  </div>
                  <div>
                    <h3 className="serif-font" style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.25rem' }}>Gelen Kutusu</h3>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.5rem', maxWidth: '320px', lineHeight: '1.5' }}>
                      Sohbet geçmişini görüntülemek ve müşterilere anlık cevap yazmak için sol taraftan bir konuşma seçin.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* SERVICE ADD/EDIT MODAL */}
      {isServiceModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '1.5rem'
        }}>
          <div className="glass" style={{
            maxWidth: '500px',
            width: '100%',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            padding: '2.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.75rem',
            position: 'relative'
          }}>
            <button
              onClick={() => setIsServiceModalOpen(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <h3 className="serif-font" style={{ fontSize: '1.5rem', color: 'var(--gold-primary)', margin: 0 }}>
              {editingService ? 'Hizmeti Düzenle' : 'Yeni Hizmet Ekle'}
            </h3>

            <form onSubmit={handleSaveService} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {actionStatus && (
                <div style={{
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: actionStatus.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  border: `1px solid ${actionStatus.success ? 'var(--success)' : 'var(--danger)'}`,
                  color: actionStatus.success ? 'var(--success)' : 'var(--danger)',
                  fontSize: '0.85rem'
                }}>
                  {actionStatus.message}
                </div>
              )}

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Hizmet Adı</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Kategori</label>
                   <select
                    className="form-input"
                    style={{ background: '#141210', color: '#f5f5f4', border: '1px solid var(--border-color)' }}
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value as any })}
                  >
                    <option value="HAIR">Saç Kesimi & Tasarım</option>
                    <option value="BEARD">Sakal Tasarımı</option>
                    <option value="CARE">Cilt & Saç Bakımı</option>
                    <option value="STYLING">Boyama & Şekillendirme</option>
                  </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Süre (Dakika)</label>
                  <input
                    type="number"
                    required
                    min={5}
                    max={360}
                    className="form-input"
                    value={serviceForm.duration}
                    onChange={(e) => setServiceForm({ ...serviceForm, duration: parseInt(e.target.value) || 30 })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Fiyat (TL)</label>
                <input
                  type="number"
                  required
                  min={1}
                  className="form-input"
                  value={serviceForm.price}
                  onChange={(e) => setServiceForm({ ...serviceForm, price: parseInt(e.target.value) || 0 })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Hizmet Açıklaması</label>
                <textarea
                  required
                  className="form-input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIsServiceModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ padding: '0.7rem 1.25rem' }}
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn btn-primary"
                  style={{ padding: '0.7rem 1.5rem', gap: '0.5rem' }}
                >
                  {actionLoading ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STYLIST ADD/EDIT MODAL */}
      {isStylistModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: '1.5rem'
        }}>
          <div className="glass" style={{
            maxWidth: '500px',
            width: '100%',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            padding: '2.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.75rem',
            position: 'relative'
          }}>
            <button
              onClick={() => setIsStylistModalOpen(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={20} />
            </button>

            <h3 className="serif-font" style={{ fontSize: '1.5rem', color: 'var(--gold-primary)', margin: 0 }}>
              {editingStylist ? 'Ekip Üyesini Düzenle' : 'Yeni Ekip Üyesi Ekle'}
            </h3>

            <form onSubmit={handleSaveStylist} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {actionStatus && (
                <div style={{
                  padding: '0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: actionStatus.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  border: `1px solid ${actionStatus.success ? 'var(--success)' : 'var(--danger)'}`,
                  color: actionStatus.success ? 'var(--success)' : 'var(--danger)',
                  fontSize: '0.85rem'
                }}>
                  {actionStatus.message}
                </div>
              )}

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">İsim Soyisim</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={stylistForm.name}
                  onChange={(e) => setStylistForm({ ...stylistForm, name: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Uzmanlık Alanı / Ünvan</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  placeholder="Uzman Stilist, Saç Tasarımcı, Sakal Uzmanı vb."
                  value={stylistForm.specialty}
                  onChange={(e) => setStylistForm({ ...stylistForm, specialty: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Değerlendirme Puanı (Rating)</label>
                <input
                  type="number"
                  required
                  step={0.1}
                  min={1}
                  max={5}
                  className="form-input"
                  value={stylistForm.rating}
                  onChange={(e) => setStylistForm({ ...stylistForm, rating: parseFloat(e.target.value) || 5.0 })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Ekip Üyesi Resmi (Yükle)</label>
                <input
                  type="file"
                  accept="image/*"
                  className="form-input"
                  style={{ background: '#141210', color: '#f5f5f4', border: '1px solid var(--border-color)', padding: '0.5rem' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 2 * 1024 * 1024) {
                        alert('Resim boyutu 2MB\'tan küçük olmalıdır.');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setStylistForm({ ...stylistForm, image: reader.result as string });
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                {stylistForm.image && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Önizleme:</span>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '50%',
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      <img src={stylistForm.image} alt="Stylist Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <button
                      type="button"
                      className="btn"
                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: 'var(--radius-sm)' }}
                      onClick={() => setStylistForm({ ...stylistForm, image: '' })}
                    >
                      Resmi Kaldır
                    </button>
                  </div>
                )}
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Kartela Arka Plan Rengi (Gradient CSS)</label>
                <select
                  className="form-input"
                  style={{ background: '#141210', color: '#f5f5f4', border: '1px solid var(--border-color)' }}
                  value={stylistForm.gradient}
                  onChange={(e) => setStylistForm({ ...stylistForm, gradient: e.target.value })}
                >
                  <option value="linear-gradient(135deg, #1f2937, #d4af37)">Klasik Gold / Kömür</option>
                  <option value="linear-gradient(135deg, #0e0e0e, #d4af37)">Modern Siyah / Altın</option>
                  <option value="linear-gradient(135deg, #064e3b, #10b981)">Emerald / Zümrüt Yeşil</option>
                  <option value="linear-gradient(135deg, #1e3a8a, #3b82f6)">Kraliyet Mavi / Safir</option>
                  <option value="linear-gradient(135deg, #3b0764, #a855f7)">Asil Mor / Ametist</option>
                  <option value="linear-gradient(135deg, #4c0519, #f43f5e)">Bordo / Yakut Kırmızı</option>
                </select>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Önizleme:</span>
                  <div style={{
                    width: '60px',
                    height: '24px',
                    borderRadius: 'var(--radius-sm)',
                    background: stylistForm.gradient,
                    border: '1px solid rgba(255,255,255,0.1)'
                  }} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIsStylistModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ padding: '0.7rem 1.25rem' }}
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn btn-primary"
                  style={{ padding: '0.7rem 1.5rem', gap: '0.5rem' }}
                >
                  {actionLoading ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Balance Editing Modal */}
      {editingBalanceUser && (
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
          <div className="glass" style={{ maxWidth: '400px', width: '100%', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', padding: '2.5rem', background: '#0a0908' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wallet size={20} color="var(--gold-primary)" />
                <h3 className="serif-font" style={{ fontSize: '1.35rem', margin: 0 }}>Cüzdan Bakiyesi Düzenle</h3>
              </div>
              <button 
                onClick={() => {
                  setEditingBalanceUser(null);
                  setNewBalanceInput('');
                }} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '1.25rem' }}
              >
                &times;
              </button>
            </div>

            <div style={{ marginBottom: '1.5rem', padding: '0.75rem', borderRadius: '4px', backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block' }}>Kullanıcı Bilgileri</span>
              <span style={{ fontWeight: 600, display: 'block', marginTop: '0.2rem' }}>{editingBalanceUser.name}</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--gold-primary)', fontWeight: 600 }}>{editingBalanceUser.phone}</span>
            </div>

            <form onSubmit={handleSaveBalance} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="form-group">
                <label htmlFor="newBalanceInput" className="form-label">Yeni Bakiye Tutarı (TL)</label>
                <input
                  type="number"
                  step="any"
                  id="newBalanceInput"
                  required
                  placeholder="Örn: 500"
                  className="form-input"
                  value={newBalanceInput}
                  onChange={(e) => setNewBalanceInput(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    setEditingBalanceUser(null);
                    setNewBalanceInput('');
                  }}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={updatingBalance}
                  className="btn btn-primary"
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                >
                  <span>{updatingBalance ? 'Güncelleniyor...' : 'Güncelle'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
