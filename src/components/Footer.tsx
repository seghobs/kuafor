'use client';

import React from 'react';
import Link from 'next/link';
import { Scissors, Phone, Mail, MapPin } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const Footer: React.FC = () => {
  const { homepageSettings } = useApp();
  
  return (
    <footer style={{
      backgroundColor: '#070605',
      borderTop: '1px solid var(--border-color)',
      padding: '4rem 0 2rem 0',
      color: 'var(--text-secondary)',
      fontSize: '0.95rem'
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
          gap: '3rem',
          marginBottom: '3rem'
        }}>
          {/* Brand Col */}
          <div>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
              <div style={{
                background: 'linear-gradient(135deg, var(--gold-secondary), var(--gold-primary))',
                padding: homepageSettings?.site_logo_image ? '0' : '0.5rem',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                overflow: 'hidden'
              }}>
                {homepageSettings?.site_logo_image ? (
                  <img src={homepageSettings.site_logo_image} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <Scissors size={16} color="var(--text-dark)" />
                )}
              </div>
              <span className="serif-font" style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '0.05em', color: 'var(--text-primary)' }}>
                {homepageSettings?.site_logo_title || 'GOLD SALON'}
              </span>
            </Link>
            <p style={{ lineHeight: '1.7', marginBottom: '1.5rem' }}>
              İstanbul'un kalbinde lüks ve konforu bir arada sunarak, kişiye özel saç tasarımı ve bakım hizmetleriyle tarzınızı yeniden tanımlıyoruz.
            </p>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <a href="#" style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', transition: 'all var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-primary)'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
              </a>
              <a href="#" style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', transition: 'all var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-primary)'}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
            </div>
          </div>

          {/* Working Hours */}
          <div>
            <h3 className="serif-font" style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>
              ÇALIŞMA SAATLERİ
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Pazartesi - Cuma:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{homepageSettings?.hours_weekdays || '09:00 - 21:00'}</span>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Cumartesi:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{homepageSettings?.hours_saturday || '09:00 - 20:00'}</span>
              </li>
              <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Pazar:</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{homepageSettings?.hours_sunday || '10:00 - 18:00'}</span>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="serif-font" style={{ color: 'var(--text-primary)', fontSize: '1.25rem', marginBottom: '1.5rem', letterSpacing: '0.05em' }}>
              İLETİŞİM BİLGİLERİ
            </h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                <MapPin size={18} color="var(--gold-primary)" style={{ marginTop: '0.2rem', flexShrink: 0 }} />
                <span>Nispetiye Cad. No: 42, Beşiktaş, İstanbul</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Phone size={18} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
                <a href="tel:+902125555555" style={{ transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>+90 (212) 555 55 55</a>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Mail size={18} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
                <a href="mailto:info@kuafordegisim.com" style={{ transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>info@kuafordegisim.com</a>
              </li>
            </ul>
          </div>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.05)', margin: '2rem 0' }} />

        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          fontSize: '0.85rem',
          color: 'var(--text-muted)'
        }}>
          <p>© {new Date().getFullYear()} {homepageSettings?.site_logo_title || 'Gold Salon'}. Tüm hakları saklıdır.</p>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <a href="#" style={{ transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}>Gizlilik Politikası</a>
            <a href="#" style={{ transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}>Kullanım Şartları</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
