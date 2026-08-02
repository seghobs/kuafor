'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useApp } from '@/context/AppContext';
import { Sparkles, Calendar, Clock, Star, Phone, MapPin, ChevronRight, Award, Shield, Heart, Scissors } from 'lucide-react';
import { motion } from 'framer-motion';

const getCategoryLabel = (category: string) => {
  switch (category) {
    case 'HAIR': return 'SAÇ HİZMETİ';
    case 'BEARD': return 'SAKAL TASARIMI';
    case 'CARE': return 'LÜKS CİLT BAKIMI';
    case 'STYLING': return 'SAÇ ŞEKİLLENDİRME';
    default: return 'ÖZEL HİZMET';
  }
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'HAIR':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="9.8" y1="8.2" x2="21" y2="19"/><line x1="9.8" y1="15.8" x2="21" y2="5"/></svg>
      );
    case 'BEARD':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v10"/><path d="M8 4h8"/><path d="M10 8h4"/><path d="M9 12h6a3 3 0 0 1 3 3v5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-5a3 3 0 0 1 3-3z"/></svg>
      );
    case 'CARE':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-4.3-7-11-7-11S5 10.7 5 15a7 7 0 0 0 7 7z"/></svg>
      );
    case 'STYLING':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 10s3-3 5-3 5 3 7 3 5-3 8-3"/><path d="M2 14s3-3 5-3 5 3 7 3 5-3 8-3"/><path d="M2 18s3-3 5-3 5 3 7 3 5-3 8-3"/></svg>
      );
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
      );
  }
};

const defaultHomepageSettings = {
  hero_subtitle: 'Kişiselleştirilmiş Lüks Deneyimi',
  hero_title: 'Tarzınızı Yeniden Tanımlayın.',
  hero_description: 'Modern teknikler ve klasik ustalıkla harmanlanmış saç tasarımı, sakal tasarımı ve özel bakım seanslarıyla kendinize hak ettiğiniz lüksü hediye edin.',
  hero_image_base: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=500&q=80',
  hero_image_floating: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=400&q=80',
  hero_est_year: 'EST. 2018',
  hero_rating_label: '4.9/5 Müşteri Puanı',
  hero_rating_desc: "1000'den fazla mutlu müşteri ve kusursuz geri bildirim.",
  services_subtitle: 'Hizmet Skalamız',
  services_title: 'Sizin İçin Seçtiklerimiz',
  services_description: 'Tüm işlemlerimizde dünya standartlarında lüks bakım ürünleri ve profesyonel ekipmanlar kullanılmaktadır.',
  stylists_subtitle: 'Ustalarımız',
  stylists_title: 'Saç Tasarım Uzmanlarımız',
  stylists_description: 'Her biri kendi alanında uzman, tarzınızı en iyi şekilde analiz edip uygulayan stilistlerimizle tanışın.',
  features_json: JSON.stringify([
    { id: 'f1', title: 'Hijyen & Güven', description: 'Kullandığımız tüm aletler her tıraştan sonra UV sterilizasyon cihazlarında sterilize edilmektedir.', icon: 'Shield' },
    { id: 'f2', title: 'Kaliteli Malzeme', description: 'Dünyaca ünlü markaların saç ve sakal bakım şampuanlarını, toniklerini ve waxlarını kullanıyoruz.', icon: 'Award' },
    { id: 'f3', title: 'Müşteri Memnuniyeti', description: 'Siz salondan %100 mutlu ve yenilenmiş ayrılana kadar işimizi aşkla yapıyoruz.', icon: 'Heart' }
  ]),
  contact_subtitle: 'Bizi Bulun',
  contact_title: 'İletişim & Konum',
  contact_description: 'İstanbul Beşiktaş\'ın en gözde yerinde bulunan salonumuza kolayca ulaşabilirsiniz. Araçlarınız için otopark hizmetimiz mevcuttur.',
  contact_address: 'Nispetiye Cad. No: 42, Beşiktaş, İstanbul',
  contact_phone: '+90 (212) 555 55 55',
  contact_map_title: 'Harita Görünümü',
  contact_map_text: 'Beşiktaş, Nispetiye Caddesi üzerinde merkezi konumda.',
  contact_map_url: 'https://maps.google.com',
  site_logo_title: 'GOLD SALON',
  site_logo_image: '',
  hours_weekdays: '09:00 - 21:00',
  hours_saturday: '09:00 - 20:00',
  hours_sunday: '10:00 - 18:00',
  is_wallet_active: 1,
  is_chat_active: 1,
  is_rating_active: 1,
  is_booking_active: 1,
  is_holiday_active: 0,
  is_sitemap_active: 1,
  smtp_host: '',
  smtp_port: 587,
  smtp_user: '',
  smtp_pass: '',
  smtp_from: '',
  is_smtp_active: 0
};

const getFeatureIcon = (iconName: string) => {
  switch (iconName) {
    case 'Shield': return <Shield size={28} color="var(--gold-primary)" />;
    case 'Award': return <Award size={28} color="var(--gold-primary)" />;
    case 'Heart': return <Heart size={28} color="var(--gold-primary)" />;
    default: return <Award size={28} color="var(--gold-primary)" />;
  }
};

export default function Home() {
  const { services, stylists, homepageSettings } = useApp();
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'HAIR' | 'BEARD' | 'CARE' | 'STYLING'>('ALL');

  const settings = homepageSettings || defaultHomepageSettings;

  if (settings.is_holiday_active === 1) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#0a0908', color: 'var(--text-primary)' }}>
        <header className="glass" style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, borderBottom: '1px solid var(--border-color)', backdropFilter: 'blur(10px)' }}>
          <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.25rem', color: 'var(--gold-primary)', fontFamily: 'var(--font-serif)', letterSpacing: '0.05em' }}>
              <Scissors size={20} />
              <span>{settings.site_logo_title}</span>
            </div>
          </div>
        </header>

        <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 1rem 80px 1rem', background: 'radial-gradient(circle at center, #1c1a17 0%, #0a0908 100%)' }}>
          <div style={{ maxWidth: '600px', textAlign: 'center', width: '100%' }}>
            <div className="glass" style={{ padding: '3.5rem 2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.75rem', boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(212,175,55,0.06)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)' }}>
                <Calendar size={36} />
              </div>
              <h1 className="serif-font" style={{ fontSize: '2.25rem', margin: 0, color: 'var(--gold-primary)', letterSpacing: '0.02em' }}>Bugün Tatildeyiz / Kapalıyız</h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.75', fontSize: '1rem', margin: 0 }}>
                Değerli müşterilerimiz, bugün salonumuz kapalıdır / tatildedir. Bu süre zarfında online randevu alımı ve sohbet desteği geçici olarak devre dışıdır. Bir sonraki iş gününde görüşmek dileğiyle, anlayışınız için teşekkür ederiz.
              </p>
              
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '2rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  <Clock size={16} color="var(--gold-primary)" />
                  <span>Çalışma Saatlerimiz: {settings.hours_weekdays} (Hafta İçi)</span>
                </div>
                {settings.contact_address && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
                    <MapPin size={16} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
                    <span>{settings.contact_address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  let features = [];
  try {
    features = JSON.parse(settings.features_json);
  } catch (e) {
    features = JSON.parse(defaultHomepageSettings.features_json);
  }

  const filteredServices = activeCategory === 'ALL' 
    ? services 
    : services.filter(s => s.category === activeCategory);

  const categories = [
    { id: 'ALL', name: 'Tüm Hizmetler' },
    { id: 'HAIR', name: 'Saç Kesimi' },
    { id: 'BEARD', name: 'Sakal Tasarımı' },
    { id: 'CARE', name: 'Bakım' },
    { id: 'STYLING', name: 'Şekillendirme' }
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Hero Section */}
      <section style={{
        position: 'relative',
        padding: '180px 0 120px 0',
        overflow: 'hidden',
        background: 'radial-gradient(ellipse at top, #141210 0%, #0a0908 100%)',
        flex: 1,
        display: 'flex',
        alignItems: 'center'
      }}>
        {/* Floating gradient glow spots */}
        <div style={{
          position: 'absolute',
          top: '15%',
          left: '5%',
          width: '35%',
          height: '40%',
          background: 'radial-gradient(circle, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0) 70%)',
          filter: 'blur(80px)',
          pointerEvents: 'none',
          zIndex: 0
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          right: '5%',
          width: '40%',
          height: '45%',
          background: 'radial-gradient(circle, rgba(140, 109, 35, 0.08) 0%, rgba(140, 109, 35, 0) 75%)',
          filter: 'blur(90px)',
          pointerEvents: 'none',
          zIndex: 0
        }} />
        
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '4rem', alignItems: 'center' }}>
            
            {/* Hero Text */}
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 1rem', background: 'rgba(212, 175, 55, 0.06)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(212, 175, 55, 0.12)', marginBottom: '1.5rem' }}>
                <Sparkles size={14} color="var(--gold-primary)" />
                <span style={{ fontSize: '0.8rem', letterSpacing: '0.15em', fontWeight: 600, textTransform: 'uppercase', color: 'var(--gold-primary)' }}>
                  {settings.hero_subtitle}
                </span>
              </div>

              <h1 className="serif-font" style={{ fontSize: 'clamp(2.8rem, 5.5vw, 4.5rem)', lineHeight: 1.15, fontWeight: 700, marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
                {settings.hero_title}
              </h1>
              
              <p className="text-muted" style={{ fontSize: '1.1rem', lineHeight: '1.85', marginBottom: '2.5rem', maxWidth: '540px' }}>
                {settings.hero_description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem' }}>
                {settings.is_booking_active !== 0 ? (
                  <Link href="/booking" className="btn btn-primary" style={{ padding: '1.1rem 2.2rem', fontSize: '1rem', letterSpacing: '0.05em', borderRadius: 'var(--radius-sm)' }}>
                    <Calendar size={18} />
                    <span>Randevu Oluştur</span>
                  </Link>
                ) : (
                  <button disabled className="btn" style={{ padding: '1.1rem 2.2rem', fontSize: '1rem', letterSpacing: '0.05em', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid var(--border-color)', cursor: 'not-allowed', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <Calendar size={18} />
                    <span>Randevu Sistemi Kapalı</span>
                  </button>
                )}
                <a href="#hizmetler" className="btn btn-secondary" style={{ 
                  padding: '1.1rem 2.2rem', 
                  fontSize: '1rem', 
                  letterSpacing: '0.05em',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  background: 'rgba(255,255,255,0.02)',
                  transition: 'all var(--transition-normal)'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--gold-primary)'; e.currentTarget.style.color = 'var(--gold-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  <span>Hizmetlerimizi Gör</span>
                  <ChevronRight size={18} />
                </a>
              </div>
            </div>

            {/* Hero Visual Card (Floating 3D Glass Card) */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="glass" style={{
                width: '100%',
                maxWidth: '440px',
                aspectRatio: '4/5',
                borderRadius: 'var(--radius-lg)',
                padding: '2rem 1.75rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
                border: '1px solid rgba(212, 175, 55, 0.15)',
                background: 'linear-gradient(135deg, rgba(22, 19, 16, 0.75) 0%, rgba(10, 9, 8, 0.85) 100%)',
                backdropFilter: 'blur(25px)',
                transition: 'border-color var(--transition-normal)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.4)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.15)'}
              >
                {/* Visual Accent Lines */}
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  right: '20px',
                  width: '60px',
                  height: '60px',
                  borderTop: '2px solid var(--gold-primary)',
                  borderRight: '2px solid var(--gold-primary)',
                  opacity: 0.4
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: '20px',
                  left: '20px',
                  width: '60px',
                  height: '60px',
                  borderBottom: '2px solid var(--gold-primary)',
                  borderLeft: '2px solid var(--gold-primary)',
                  opacity: 0.4
                }} />

                {/* Badge top */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', zIndex: 2 }}>
                  <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: 'rgba(212, 175, 55, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid var(--gold-primary)'
                  }}>
                    <Award size={24} color="var(--gold-primary)" />
                  </div>
                  <div className="glass" style={{ padding: '0.4rem 0.8rem', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', fontWeight: 600, color: 'var(--gold-primary)' }}>
                    {settings.hero_est_year}
                  </div>
                </div>

                {/* Overlapping Editorial Collage (Ultra-Premium 3D Look) */}
                <div style={{ position: 'relative', height: '240px', margin: '1.5rem 0', zIndex: 2 }}>
                  {/* Base Image (Luxury Salon Interior) */}
                  <div style={{
                    width: '80%',
                    height: '190px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
                    transition: 'all var(--transition-normal)'
                  }}
                  onMouseEnter={(e) => { 
                    e.currentTarget.style.borderColor = 'var(--gold-primary)'; 
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => { 
                    e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.2)'; 
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                  >
                    <img 
                      src={settings.hero_image_base} 
                      alt="Lüks Kuaför Salonu"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 100%)' }} />
                  </div>

                  {/* Overlapping Floating Image (Styling Detail) */}
                  <div style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '0',
                    width: '52%',
                    height: '130px',
                    borderRadius: 'var(--radius-md)',
                    overflow: 'hidden',
                    border: '2px solid var(--gold-secondary)',
                    boxShadow: '0 15px 35px rgba(0,0,0,0.6)',
                    transition: 'all var(--transition-normal)',
                    zIndex: 3
                  }}
                  onMouseEnter={(e) => { 
                    e.currentTarget.style.borderColor = 'var(--gold-primary)'; 
                    e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; 
                  }}
                  onMouseLeave={(e) => { 
                    e.currentTarget.style.borderColor = 'var(--gold-secondary)'; 
                    e.currentTarget.style.transform = 'translateY(0) scale(1)'; 
                  }}
                  >
                    <img 
                      src={settings.hero_image_floating} 
                      alt="Lüks Deri Berber Koltuğu"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 100%)' }} />
                  </div>
                </div>

                {settings.is_rating_active !== 0 && (
                  <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.3)', zIndex: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <div style={{ display: 'flex', gap: '0.1rem' }}>
                        {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="var(--gold-primary)" color="var(--gold-primary)" />)}
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{settings.hero_rating_label}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {settings.hero_rating_desc}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="hizmetler" style={{ padding: '100px 0', background: '#0a0908', borderTop: '1px solid rgba(255,255,255,0.02)' }}>
        <div className="container">
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>{settings.services_subtitle}</span>
            <h2 className="serif-font" style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }}>{settings.services_title}</h2>
            <p className="text-muted" style={{ maxWidth: '600px', margin: '0 auto' }}>{settings.services_description}</p>
          </div>

          {/* Category Tabs */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id as any)}
                className="btn"
                style={{
                  padding: '0.6rem 1.25rem',
                  fontSize: '0.9rem',
                  backgroundColor: activeCategory === cat.id ? 'var(--gold-primary)' : 'rgba(255,255,255,0.02)',
                  color: activeCategory === cat.id ? 'var(--text-dark)' : 'var(--text-secondary)',
                  border: '1px solid',
                  borderColor: activeCategory === cat.id ? 'var(--gold-primary)' : 'var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: activeCategory === cat.id ? 600 : 500
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Services Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '2rem' }}>
            {filteredServices.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                whileHover={{ 
                  y: -8, 
                  borderColor: 'var(--gold-primary)', 
                  boxShadow: 'var(--shadow-lg)',
                  background: 'linear-gradient(135deg, rgba(30, 26, 22, 0.7) 0%, rgba(20, 18, 16, 0.8) 100%)'
                }}
                className="glass"
                style={{
                  borderRadius: 'var(--radius-lg)',
                  padding: '2.25rem 2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.75rem',
                  border: '1px solid var(--border-color)',
                  transition: 'background var(--transition-normal), border-color var(--transition-normal)'
                }}
              >
                <div>
                  {/* Category Badge Row */}
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem', 
                    marginBottom: '1rem',
                    color: 'var(--gold-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em'
                  }}>
                    {getCategoryIcon(service.category)}
                    <span>{getCategoryLabel(service.category)}</span>
                  </div>

                  {/* Title & Price Row */}
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginBottom: '1rem',
                    gap: '1rem'
                  }}>
                    <h3 style={{ 
                      fontSize: '1.35rem', 
                      fontWeight: 600, 
                      color: 'var(--text-primary)',
                      lineHeight: '1.2'
                    }}>
                      {service.name}
                    </h3>
                    <div style={{ 
                      whiteSpace: 'nowrap',
                      background: 'rgba(212, 175, 55, 0.08)',
                      border: '1px solid rgba(212, 175, 55, 0.25)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      color: 'var(--gold-primary)',
                      fontFamily: 'var(--font-sans)'
                    }}>
                      {service.price} TL
                    </div>
                  </div>
                  
                  {/* Description */}
                  <p style={{ 
                    fontSize: '0.9rem', 
                    color: 'var(--text-secondary)', 
                    lineHeight: '1.6',
                    minHeight: '4.8rem' // Fix height to align bottom row
                  }}>
                    {service.description}
                  </p>
                </div>

                {/* Bottom Duration & Action Button */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  borderTop: '1px solid rgba(255, 255, 255, 0.05)', 
                  paddingTop: '1.25rem',
                  marginTop: 'auto'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <Clock size={14} color="var(--gold-secondary)" />
                    <span>{service.duration} Dakika</span>
                  </div>
                  
                  <Link 
                    href={`/booking?service=${service.id}`} 
                    className="btn"
                    style={{ 
                      padding: '0.4rem 1rem', 
                      fontSize: '0.85rem', 
                      borderColor: 'rgba(212, 175, 55, 0.3)', 
                      color: 'var(--gold-primary)',
                      backgroundColor: 'transparent',
                      border: '1px solid rgba(212,175,55,0.3)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      transition: 'all var(--transition-fast)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'var(--gold-primary)';
                      e.currentTarget.style.color = 'var(--text-dark)';
                      e.currentTarget.style.borderColor = 'var(--gold-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = 'var(--gold-primary)';
                      e.currentTarget.style.borderColor = 'rgba(212,175,55,0.3)';
                    }}
                  >
                    <span>Hemen Al</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* Barber Showcase Section */}
      <section id="ekibimiz" style={{ padding: '100px 0', background: '#11100e', borderTop: '1px solid rgba(255,255,255,0.02)' }}>
        <div className="container">
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>{settings.stylists_subtitle}</span>
            <h2 className="serif-font" style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1rem' }}>{settings.stylists_title}</h2>
            <p className="text-muted" style={{ maxWidth: '600px', margin: '0 auto' }}>{settings.stylists_description}</p>
          </div>

          {/* Stylists Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '2.5rem' }}>
            {stylists.map((stylist) => (
              <div 
                key={stylist.id}
                className="glass glass-hover"
                style={{
                  borderRadius: 'var(--radius-lg)',
                  overflow: 'hidden',
                  textAlign: 'center',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  transition: 'all var(--transition-normal)'
                }}
              >
                {/* Geometric Abstract Icon Avatar or Real Image */}
                <div style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  background: stylist.image ? 'none' : stylist.gradient,
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: 'var(--shadow-md)',
                  border: '2px solid var(--border-color)',
                  color: 'white',
                  fontSize: '2rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-serif)',
                  overflow: 'hidden'
                }}>
                  {stylist.image ? (
                    <img src={stylist.image} alt={stylist.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    stylist.name.split(' ').map(n => n[0]).join('')
                  )}
                </div>

                {settings.is_rating_active !== 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    <Star size={16} fill="var(--gold-primary)" color="var(--gold-primary)" />
                    <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{stylist.rating}</span>
                  </div>
                )}

                <h3 className="serif-font" style={{ fontSize: '1.35rem', fontWeight: 600, marginBottom: '0.25rem' }}>{stylist.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--gold-primary)', fontWeight: 500, marginBottom: '1rem' }}>{stylist.specialty}</p>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                  Saç modasını yakından takip eden, özgün kesim ve sakal tasarımlarıyla öne çıkan usta stilistimiz.
                </p>

                <Link href={`/booking?stylist=${stylist.id}`} className="btn btn-secondary" style={{ width: '100%', padding: '0.6rem' }}>
                  <span>Randevu Planla</span>
                </Link>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Why Choose Us */}
      <section style={{ padding: '100px 0', background: '#0a0908', borderTop: '1px solid rgba(255,255,255,0.02)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '3rem' }}>
            {features.map((feature: any) => (
              <div key={feature.id} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', textAlign: 'center' }}>
                <div style={{ width: '60px', height: '60px', borderRadius: 'var(--radius-md)', background: 'rgba(212,175,55,0.08)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
                  {getFeatureIcon(feature.icon)}
                </div>
                <h3 className="serif-font" style={{ fontSize: '1.25rem', fontWeight: 600 }}>{feature.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Info & Location Section */}
      <section id="iletisim" style={{ padding: '80px 0', background: '#11100e', borderTop: '1px solid rgba(255,255,255,0.02)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: '3rem', alignItems: 'center' }}>
            
            {/* Info */}
            <div>
              <span style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>{settings.contact_subtitle}</span>
              <h2 className="serif-font" style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '1.5rem' }}>{settings.contact_title}</h2>
              <p className="text-muted" style={{ marginBottom: '2rem', lineHeight: '1.7' }}>
                {settings.contact_description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(212, 175, 55, 0.05)', border: '1px solid var(--border-color)', display: 'flex' }}>
                    <MapPin size={20} color="var(--gold-primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Adres</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{settings.contact_address}</p>
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(212, 175, 55, 0.05)', border: '1px solid var(--border-color)', display: 'flex' }}>
                    <Phone size={20} color="var(--gold-primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>Telefon</h4>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{settings.contact_phone}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Static Map Mockup with Premium Look */}
            <div className="glass" style={{
              borderRadius: 'var(--radius-lg)',
              height: '350px',
              width: '100%',
              overflow: 'hidden',
              position: 'relative',
              border: '1px solid var(--border-color)',
              background: 'radial-gradient(circle, #201a15 0%, #0d0c0b 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: '2rem',
              textAlign: 'center'
            }}>
              {/* Background Map Grid Effect */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0.05,
                backgroundImage: 'radial-gradient(circle, var(--gold-primary) 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }} />

              {/* Gold Pin */}
              <motion.div 
                animate={{ y: [0, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                style={{
                  background: 'linear-gradient(135deg, var(--gold-secondary), var(--gold-primary))',
                  padding: '1.25rem',
                  borderRadius: '50%',
                  boxShadow: '0 0 20px var(--gold-primary)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: '1.5rem',
                  zIndex: 1
                }}
              >
                <MapPin size={32} color="var(--text-dark)" />
              </motion.div>

              <h3 className="serif-font" style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', zIndex: 1 }}>{settings.contact_map_title}</h3>
              <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '1.5rem', zIndex: 1 }}>{settings.contact_map_text}</p>
              
              <a 
                href={settings.contact_map_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem', zIndex: 1 }}
              >
                Google Haritalarda Aç
              </a>
            </div>

          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
