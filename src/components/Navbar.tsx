'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Scissors, User, LogOut, Calendar, LayoutDashboard, Menu, X } from 'lucide-react';
import AuthModal from './AuthModal';

const Navbar: React.FC = () => {
  const { currentUser, logout, homepageSettings } = useApp();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="navbar-layout glass" style={{ borderBottom: '1px solid var(--border-color)', backdropFilter: 'blur(12px)', transition: 'all var(--transition-normal)' }}>
        <div className="container" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          
          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, var(--gold-secondary), var(--gold-primary))',
              padding: homepageSettings?.site_logo_image ? '0' : '0.5rem',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 10px var(--gold-glow)',
              width: '36px',
              height: '36px',
              overflow: 'hidden'
            }}>
              {homepageSettings?.site_logo_image ? (
                <img src={homepageSettings.site_logo_image} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Scissors size={18} color="var(--text-dark)" />
              )}
            </div>
            <span className="serif-font" style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '0.05em' }}>
              {homepageSettings?.site_logo_title || 'GOLD SALON'}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} className="desktop-only">
            <Link href="/#hizmetler" style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-secondary)', transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
              Hizmetlerimiz
            </Link>
            <Link href="/#ekibimiz" style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-secondary)', transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
              Ekibimiz
            </Link>
            <Link href="/#iletisim" style={{ fontSize: '0.95rem', fontWeight: 500, color: 'var(--text-secondary)', transition: 'color var(--transition-fast)' }} onMouseEnter={(e) => e.currentTarget.style.color = 'var(--gold-primary)'} onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}>
              İletişim
            </Link>
          </nav>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }} className="desktop-only">
            {currentUser ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Link 
                  href="/dashboard" 
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                >
                  <User size={16} />
                  <span>Randevularım</span>
                </Link>
                {currentUser.role === 'admin' && (
                  <Link 
                    href="/admin" 
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', borderColor: 'var(--gold-primary)', color: 'var(--gold-primary)' }}
                  >
                    <LayoutDashboard size={16} />
                    <span>Yönetici Paneli</span>
                  </Link>
                )}
                <button 
                  onClick={logout}
                  className="btn btn-ghost"
                  style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}
                  title="Çıkış Yap"
                >
                  <LogOut size={18} color="var(--danger)" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
              >
                <User size={16} />
                <span>Giriş Yap</span>
              </button>
            )}

            <Link href="/booking" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
              <Calendar size={16} />
              <span>Randevu Al</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="mobile-only btn btn-ghost" 
            style={{ padding: '0.5rem' }} 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} color="var(--gold-primary)" /> : <Menu size={24} color="var(--gold-primary)" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="mobile-only glass" style={{
            position: 'absolute',
            top: '80px',
            left: 0,
            right: 0,
            padding: '2rem 1.25rem',
            backgroundColor: '#0e0d0b', // Solid dark background to prevent bleed-through
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem',
            zIndex: 99,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)'
          }}>
            <Link 
              href="/#hizmetler" 
              style={{ fontSize: '1.1rem', fontWeight: 500 }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Hizmetlerimiz
            </Link>
            <Link 
              href="/#ekibimiz" 
              style={{ fontSize: '1.1rem', fontWeight: 500 }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Ekibimiz
            </Link>
            <Link 
              href="/#iletisim" 
              style={{ fontSize: '1.1rem', fontWeight: 500 }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              İletişim
            </Link>
            <hr style={{ border: 'none', borderTop: '1px solid rgba(255,255,255,0.08)' }} />
            
            {currentUser ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>Müşteri: {currentUser.name}</span>
                  <button 
                    onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                    className="btn btn-ghost"
                    style={{ padding: '0.25rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--danger)' }}
                  >
                    <LogOut size={16} />
                    <span>Çıkış</span>
                  </button>
                </div>
                <Link 
                  href="/dashboard" 
                  className="btn btn-secondary"
                  style={{ width: '100%', display: 'flex', gap: '0.5rem', justifyContent: 'center' }}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <User size={16} />
                  <span>Randevularım</span>
                </Link>
                {currentUser.role === 'admin' && (
                  <Link 
                    href="/admin" 
                    className="btn btn-secondary"
                    style={{ width: '100%', display: 'flex', gap: '0.5rem', justifyContent: 'center', borderColor: 'var(--gold-primary)', color: 'var(--gold-primary)' }}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <LayoutDashboard size={16} />
                    <span>Yönetici Paneli</span>
                  </Link>
                )}
              </div>
            ) : (
              <button 
                onClick={() => { setIsAuthOpen(true); setIsMobileMenuOpen(false); }}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                <User size={16} />
                <span>Giriş Yap</span>
              </button>
            )}

            <Link 
              href="/booking" 
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Calendar size={16} />
              <span>Randevu Al</span>
            </Link>
          </div>
        )}
      </header>

      {/* Styled JSX for Responsive Design without Tailwind classes */}
      <style jsx global>{`
        .desktop-only {
          display: flex;
        }
        .mobile-only {
          display: none;
        }
        @media (max-width: 768px) {
          .desktop-only {
            display: none !important;
          }
          .mobile-only {
            display: flex !important;
          }
        }
      `}</style>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </>
  );
};

export default Navbar;
