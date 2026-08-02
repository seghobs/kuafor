'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useApp } from '@/context/AppContext';
import { Service, Stylist } from '@/types';
import { Check, Calendar as CalendarIcon, Clock, User as UserIcon, Scissors, ChevronLeft, ChevronRight, CheckCircle2, Sparkles, LogIn, AlertCircle, Star, Lock, Plus, X, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthModal from '@/components/AuthModal';

function BookingWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { services, stylists, appointments, bookAppointment, currentUser, homepageSettings } = useApp();

  // Wizard Steps: 1 = Service, 2 = Stylist, 3 = Date & Time, 4 = Details, 5 = Success
  const [step, setStep] = useState(1);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedStylist, setSelectedStylist] = useState<Stylist | null>(null);
  
  // Date/Time States
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [availableDates, setAvailableDates] = useState<{ value: string; label: string; weekday: string }[]>([]);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  
  // Customer details form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Nakit' | 'Cüzdan'>('Nakit');

  // Auth state modal toggle
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdAppointmentId, setCreatedAppointmentId] = useState<string | null>(null);
  const [pendingBooking, setPendingBooking] = useState<any | null>(null);
  const [pendingBookingCart, setPendingBookingCart] = useState<any[] | null>(null);

  // Cart of appointments for bulk booking
  const [bookingCart, setBookingCart] = useState<{
    id: string;
    services: Service[];
    stylist: Stylist;
    date: string;
    timeSlot: string;
  }[]>([]);

  const handleAddToBookingCart = () => {
    if (selectedServices.length === 0) {
      alert('Lütfen önce hizmet seçin.');
      return;
    }
    if (!selectedStylist) {
      alert('Lütfen önce stilist seçin.');
      return;
    }
    if (!selectedDate || !selectedTimeSlot) {
      alert('Lütfen tarih ve saat seçin.');
      return;
    }

    // Check if slot is already booked for this stylist in DB
    const isConflictInDb = appointments.some(
      app => app.stylistId === selectedStylist.id && 
             app.date === selectedDate && 
             app.timeSlot === selectedTimeSlot && 
             app.status !== 'CANCELLED'
    );
    if (isConflictInDb) {
      alert('Bu tarih ve saat seçilen stilist için zaten dolu.');
      return;
    }

    // Check if this slot is already added in the cart
    const isConflictInCart = bookingCart.some(
      item => item.date === selectedDate && item.timeSlot === selectedTimeSlot
    );
    if (isConflictInCart) {
      alert('Bu tarih ve saat dilimini zaten listenize eklediniz.');
      return;
    }

    const newCartItem = {
      id: `cart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      services: selectedServices,
      stylist: selectedStylist,
      date: selectedDate,
      timeSlot: selectedTimeSlot
    };

    setBookingCart(prev => [...prev, newCartItem]);
    setSelectedTimeSlot(''); // clear slot for next selection
  };

  const handleRemoveFromBookingCart = (id: string) => {
    setBookingCart(prev => prev.filter(item => item.id !== id));
  };

  // Automatically submit booking once user logs in
  useEffect(() => {
    async function checkAndConfirmPendingBooking() {
      const localPending = localStorage.getItem('kuafor_pending_booking');
      const activePending = pendingBooking || (localPending ? JSON.parse(localPending) : null);

      const localPendingCart = localStorage.getItem('kuafor_pending_booking_cart');
      const activePendingCart = pendingBookingCart || (localPendingCart ? JSON.parse(localPendingCart) : null);

      if (currentUser) {
        if (activePendingCart && Array.isArray(activePendingCart) && activePendingCart.length > 0) {
          setSubmitError(null);
          try {
            let allSuccess = true;
            let errorMsg = '';
            for (const item of activePendingCart) {
              const allServiceNames = item.services.map((s: any) => s.name).join(', ');
              const combinedNotes = `Seçilen Hizmetler: ${allServiceNames}. ${notes ? 'Müşteri Notu: ' + notes : ''}`;
              
              const res = await bookAppointment({
                serviceId: item.services[0].id,
                stylistId: item.stylist.id,
                date: item.date,
                timeSlot: item.timeSlot,
                customerName: currentUser.name,
                customerPhone: currentUser.phone,
                notes: combinedNotes,
                paymentMethod: paymentMethod || 'Nakit'
              });

              if (!res.success) {
                allSuccess = false;
                errorMsg = res.error || 'Bazı randevular oluşturulamadı.';
              }
            }

            if (allSuccess) {
              setPendingBookingCart(null);
              localStorage.removeItem('kuafor_pending_booking_cart');
              setStep(5);
            } else {
              setSubmitError(errorMsg);
            }
          } catch (e) {
            setSubmitError('Giriş sonrası randevular alınırken hata oluştu.');
          }
        } 
        else if (activePending) {
          setSubmitError(null);
          try {
            const res = await bookAppointment({
              serviceId: activePending.serviceId,
              stylistId: activePending.stylistId,
              date: activePending.date,
              timeSlot: activePending.timeSlot,
              customerName: currentUser.name,
              customerPhone: currentUser.phone,
              notes: activePending.notes,
              paymentMethod: activePending.paymentMethod || 'Nakit'
            });

            if (res.success && res.appointment) {
              setCreatedAppointmentId(res.appointment.id);
              setPendingBooking(null);
              localStorage.removeItem('kuafor_pending_booking');
              setStep(5);
            } else {
              setSubmitError(res.error || 'Randevu oluşturulamadı. Seçilen saat dolu olabilir.');
            }
          } catch (e) {
            setSubmitError('İşlem sırasında beklenmedik bir hata oluştu.');
          }
        }
      }
    }

    checkAndConfirmPendingBooking();
  }, [currentUser, pendingBooking, pendingBookingCart]);

  // Initialize query parameters if passed from landing page
  useEffect(() => {
    const serviceId = searchParams.get('service');
    const stylistId = searchParams.get('stylist');

    if (serviceId) {
      const service = services.find(s => s.id === serviceId);
      if (service) setSelectedServices([service]);
    }
    if (stylistId) {
      const stylist = stylists.find(s => s.id === stylistId);
      if (stylist) setSelectedStylist(stylist);
    }
  }, [searchParams, services, stylists]);

  // Sync user info if logged in
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setPhone(currentUser.phone);
    } else {
      setName('');
      setPhone('');
    }
  }, [currentUser]);

  // Generate available dates (next 7 days starting from 2026-08-01)
  useEffect(() => {
    const dates = [];
    const weekdays = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
    const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

    const baseDate = new Date('2026-08-01'); // Fix the date to user's local timeline for consistent demo

    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);

      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateString = `${yyyy}-${mm}-${dd}`;

      dates.push({
        value: dateString,
        label: `${d.getDate()} ${months[d.getMonth()]}`,
        weekday: weekdays[d.getDay()]
      });
    }
    setAvailableDates(dates);
    if (dates.length > 0) {
      setSelectedDate(dates[0].value);
    }
  }, []);

  // Generate time slots (09:00 - 20:00)
  useEffect(() => {
    const slots = [];
    for (let hour = 9; hour <= 19; hour++) {
      const hr = String(hour).padStart(2, '0');
      slots.push(`${hr}:00`);
      slots.push(`${hr}:30`);
    }
    setTimeSlots(slots);
  }, []);

  const handleServiceToggle = (service: Service) => {
    if (selectedServices.some(s => s.id === service.id)) {
      setSelectedServices(selectedServices.filter(s => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  const getBookedSlotsForDate = (date: string, stylistId: string) => {
    return appointments
      .filter(app => app.date === date && app.stylistId === stylistId && app.status !== 'CANCELLED')
      .map(app => app.timeSlot);
  };

  const handleNextStep = () => {
    if (step === 1 && selectedServices.length === 0) return;
    if (step === 2 && !selectedStylist) return;
    if (step === 3) {
      if (bookingCart.length === 0) {
        if (selectedDate && selectedTimeSlot && selectedServices.length > 0 && selectedStylist) {
          const autoItem = {
            id: `cart-auto-${Date.now()}`,
            services: selectedServices,
            stylist: selectedStylist,
            date: selectedDate,
            timeSlot: selectedTimeSlot
          };
          setBookingCart([autoItem]);
        } else {
          alert('Lütfen en az bir tarih ve saat seçip listenize ekleyin.');
          return;
        }
      }
      setStep(4);
      return;
    }
    setStep(step + 1);
  };

  const handlePrevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleBookingSubmit = async () => {
    if (!name || !phone) {
      setSubmitError('Lütfen adınızı ve telefon numaranızı girin.');
      return;
    }
    setSubmitError(null);

    if (bookingCart.length === 0) {
      setSubmitError('Lütfen en az bir randevu seçin.');
      return;
    }

    if (!currentUser) {
      // User is not logged in: save cart as pending and prompt for login/registration
      setPendingBookingCart(bookingCart);
      localStorage.setItem('kuafor_pending_booking_cart', JSON.stringify(bookingCart));
      setStep(5);
      return;
    }

    try {
      let allSuccess = true;
      let errorMsg = '';
      const createdIds: string[] = [];

      for (const item of bookingCart) {
        const allServiceNames = item.services.map(s => s.name).join(', ');
        const combinedNotes = `Seçilen Hizmetler: ${allServiceNames}. ${notes ? 'Müşteri Notu: ' + notes : ''}`;

        const res = await bookAppointment({
          serviceId: item.services[0].id,
          stylistId: item.stylist.id,
          date: item.date,
          timeSlot: item.timeSlot,
          customerName: name,
          customerPhone: phone,
          notes: combinedNotes,
          paymentMethod: paymentMethod
        });

        if (res.success && res.appointment) {
          createdIds.push(res.appointment.id);
        } else {
          allSuccess = false;
          errorMsg = res.error || 'Seçilen saatlerden bazıları dolu olabilir.';
        }
      }

      if (allSuccess) {
        setCreatedAppointmentId(createdIds.join(', '));
        setStep(5);
      } else {
        setSubmitError(errorMsg);
      }
    } catch (e) {
      setSubmitError('Randevu alma işlemi sırasında bir hata oluştu.');
    }
  };

  // Helper values
  const totalPrice = bookingCart.length > 0
    ? bookingCart.reduce((sum, item) => sum + item.services.reduce((sSum, s) => sSum + s.price, 0), 0)
    : selectedServices.reduce((sum, s) => sum + s.price, 0);

  const totalDuration = bookingCart.length > 0
    ? bookingCart.reduce((sum, item) => sum + item.services.reduce((dSum, s) => dSum + s.duration, 0), 0)
    : selectedServices.reduce((sum, s) => sum + s.duration, 0);
  
  const bookedSlots = selectedStylist && selectedDate 
    ? getBookedSlotsForDate(selectedDate, selectedStylist.id)
    : [];

  if (homepageSettings?.is_holiday_active === 1) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, padding: '150px 0 80px 0', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)', display: 'flex', alignItems: 'center' }}>
          <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
            <div className="glass" style={{ padding: '3rem 2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)', marginBottom: '0.5rem' }}>
                <CalendarIcon size={36} />
              </div>
              <h1 className="serif-font" style={{ fontSize: '2rem', margin: 0, color: 'var(--gold-primary)' }}>Bugün Tatildeyiz / Kapalıyız</h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', margin: 0 }}>
                Değerli müşterilerimiz, bugün salonumuz kapalıdır / tatildedir. Bu süre zarfında online randevu alımı ve sohbet desteği geçici olarak devre dışıdır. Bir sonraki iş gününde görüşmek dileğiyle, anlayışınız için teşekkür ederiz.
              </p>
              <button
                onClick={() => router.push('/')}
                className="btn btn-secondary"
                style={{ marginTop: '1rem', padding: '0.75rem 2rem' }}
              >
                Ana Sayfaya Dön
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (homepageSettings?.is_booking_active === 0) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main style={{ flex: 1, padding: '150px 0 80px 0', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)', display: 'flex', alignItems: 'center' }}>
          <div className="container" style={{ maxWidth: '600px', textAlign: 'center' }}>
            <div className="glass" style={{ padding: '3rem 2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ width: '70px', height: '70px', borderRadius: '50%', background: 'rgba(212,175,55,0.08)', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center', color: 'var(--gold-primary)', marginBottom: '0.5rem' }}>
                <CalendarIcon size={36} />
              </div>
              <h1 className="serif-font" style={{ fontSize: '2rem', margin: 0, color: 'var(--gold-primary)' }}>Randevu Sistemi Kapalıdır</h1>
              <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.95rem', margin: 0 }}>
                Salonumuz şu an online randevu alımına geçici olarak kapalıdır. Rezervasyon işlemleri veya acil durumlar için lütfen bizimle telefon veya WhatsApp üzerinden iletişime geçiniz.
              </p>
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
                {homepageSettings?.contact_phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                    <Phone size={16} color="var(--gold-primary)" />
                    <span style={{ color: 'var(--text-primary)' }}>{homepageSettings.contact_phone}</span>
                  </div>
                )}
                {homepageSettings?.contact_address && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                    Adres: {homepageSettings.contact_address}
                  </p>
                )}
              </div>
              <button
                onClick={() => router.push('/')}
                className="btn btn-secondary"
                style={{ marginTop: '1rem', padding: '0.75rem 2rem' }}
              >
                Ana Sayfaya Dön
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main style={{ flex: 1, padding: '120px 0 80px 0', background: 'linear-gradient(180deg, #0e0d0d 0%, #0a0908 100%)' }}>
        <div className="container" style={{ maxWidth: '850px' }}>
          
          {/* Progress Header */}
          {step < 5 && (
            <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
              <span className="serif-font" style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>
                Online Rezervasyon
              </span>
              <h1 className="serif-font" style={{ fontSize: '2.5rem', marginTop: '0.25rem', marginBottom: '2rem' }}>
                Randevu Oluştur
              </h1>
              
              {/* Wizard Steps indicator */}
              <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', maxWidth: '500px', margin: '0 auto' }}>
                {/* Horizontal line */}
                <div style={{ position: 'absolute', top: '20px', left: '10%', right: '10%', height: '2px', background: 'rgba(255,255,255,0.08)', zIndex: 0 }} />
                <div style={{
                  position: 'absolute',
                  top: '20px',
                  left: '10%',
                  width: `${(step - 1) * 26.66}%`,
                  height: '2px',
                  background: 'var(--gold-primary)',
                  zIndex: 0,
                  transition: 'all 0.3s ease'
                }} />

                {[1, 2, 3, 4].map((num) => (
                  <button 
                    key={num} 
                    onClick={() => { if (num < step) setStep(num); }}
                    disabled={num >= step}
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: num < step ? 'var(--gold-primary)' : (num === step ? 'var(--bg-panel)' : 'rgba(255,255,255,0.02)'),
                      border: '2px solid',
                      borderColor: num <= step ? 'var(--gold-primary)' : 'rgba(255,255,255,0.08)',
                      color: num < step ? 'var(--text-dark)' : (num === step ? 'var(--gold-primary)' : 'var(--text-secondary)'),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                      cursor: num < step ? 'pointer' : 'default',
                      zIndex: 1,
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {num < step ? <Check size={16} /> : num}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Steps Content Area */}
          <div className="glass card-padding" style={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', minHeight: '400px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1" 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="serif-font" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--gold-primary)' }}>
                    Adım 1: Hizmet Seçimi
                  </h2>
                  <p className="text-muted" style={{ fontSize: '0.95rem', marginBottom: '2rem' }}>
                    İstediğiniz bir veya birden fazla hizmeti seçin. Toplam tutar ve süre otomatik güncellenecektir.
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {services.map((service) => {
                      const isSelected = selectedServices.some(s => s.id === service.id);
                      return (
                        <div 
                          key={service.id} 
                          onClick={() => handleServiceToggle(service)}
                          className="glass"
                          style={{
                            padding: '1.25rem',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            cursor: 'pointer',
                            borderColor: isSelected ? 'var(--gold-primary)' : 'var(--border-color)',
                            backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.04)' : 'rgba(26, 23, 20, 0.6)',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div style={{
                              width: '24px',
                              height: '24px',
                              borderRadius: '4px',
                              border: '2px solid',
                              borderColor: isSelected ? 'var(--gold-primary)' : 'var(--text-muted)',
                              background: isSelected ? 'var(--gold-primary)' : 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              {isSelected && <Check size={14} color="var(--text-dark)" />}
                            </div>
                            <div>
                              <h4 style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{service.name}</h4>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{service.description}</p>
                            </div>
                          </div>
                          
                          <div style={{ textAlign: 'right', flexShrink: 0 }}>
                            <span style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--gold-primary)', display: 'block' }}>{service.price} TL</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2" 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="serif-font" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--gold-primary)' }}>
                    Adım 2: Stilist Seçimi
                  </h2>
                  <p className="text-muted" style={{ fontSize: '0.95rem', marginBottom: '2rem' }}>
                    İşleminizi gerçekleştirmesini istediğiniz saç tasarım uzmanımızı seçin.
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                    {stylists.map((stylist) => {
                      const isSelected = selectedStylist?.id === stylist.id;
                      return (
                        <div 
                          key={stylist.id} 
                          onClick={() => setSelectedStylist(stylist)}
                          className="glass"
                          style={{
                            padding: '1.5rem',
                            borderRadius: 'var(--radius-lg)',
                            cursor: 'pointer',
                            textAlign: 'center',
                            borderColor: isSelected ? 'var(--gold-primary)' : 'var(--border-color)',
                            backgroundColor: isSelected ? 'rgba(212, 175, 55, 0.04)' : 'rgba(26, 23, 20, 0.6)',
                            transition: 'all var(--transition-fast)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center'
                          }}
                        >
                          <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: stylist.image ? 'none' : stylist.gradient,
                            marginBottom: '1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '1.5rem',
                            fontWeight: 700,
                            fontFamily: 'var(--font-serif)',
                            border: '1px solid var(--border-color)',
                            overflow: 'hidden'
                          }}>
                            {stylist.image ? (
                              <img src={stylist.image} alt={stylist.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              stylist.name.split(' ').map(n => n[0]).join('')
                            )}
                          </div>
                          
                          {homepageSettings?.is_rating_active !== 0 && (
                            <span style={{ fontSize: '0.8rem', color: 'var(--gold-primary)', display: 'inline-flex', alignItems: 'center', gap: '0.2rem', marginBottom: '0.25rem' }}>
                              <Star size={12} fill="var(--gold-primary)" color="var(--gold-primary)" />
                              {stylist.rating} Puan
                            </span>
                          )}

                          <h4 style={{ fontWeight: 600 }}>{stylist.name}</h4>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{stylist.specialty}</p>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3" 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="serif-font" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--gold-primary)' }}>
                    Adım 3: Tarih & Saat Seçimi
                  </h2>
                  <p className="text-muted" style={{ fontSize: '0.95rem', marginBottom: '2rem' }}>
                    Stilistimiz <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedStylist?.name}</span> için uygun tarih ve saat seçin.
                  </p>

                  {/* Horizontal Date Picker */}
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600, letterSpacing: '0.05em' }}>Tarih Seçin</h4>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(95px, 1fr))', 
                    gap: '0.5rem', 
                    marginBottom: '2.5rem' 
                  }}>
                    {availableDates.map((dateObj) => (
                      <button
                        key={dateObj.value}
                        onClick={() => { setSelectedDate(dateObj.value); setSelectedTimeSlot(''); }}
                        style={{
                          width: '100%',
                          padding: '0.75rem 0.4rem',
                          borderRadius: 'var(--radius-md)',
                          background: selectedDate === dateObj.value ? 'var(--gold-primary)' : 'rgba(255,255,255,0.02)',
                          color: selectedDate === dateObj.value ? 'var(--text-dark)' : 'var(--text-primary)',
                          border: '1px solid',
                          borderColor: selectedDate === dateObj.value ? 'var(--gold-primary)' : 'var(--border-color)',
                          cursor: 'pointer',
                          textAlign: 'center',
                          transition: 'all var(--transition-fast)'
                        }}
                      >
                        <span style={{ fontSize: '0.7rem', display: 'block', opacity: 0.8, textTransform: 'uppercase' }}>{dateObj.weekday}</span>
                        <span style={{ fontSize: '0.95rem', fontWeight: 700, display: 'block', marginTop: '0.15rem', whiteSpace: 'nowrap' }}>{dateObj.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Time Slots Grid */}
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', marginBottom: '0.75rem', fontWeight: 600, letterSpacing: '0.05em' }}>Saat Seçin</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.75rem' }}>
                    {timeSlots.map((slot) => {
                      const isBooked = bookedSlots.includes(slot);
                      const isSelected = selectedTimeSlot === slot;
                      return (
                        <button
                          key={slot}
                          disabled={isBooked}
                          onClick={() => setSelectedTimeSlot(slot)}
                          style={{
                            padding: '0.75rem 0.5rem',
                            borderRadius: 'var(--radius-sm)',
                            background: isBooked ? 'rgba(255,255,255,0.01)' : (isSelected ? 'var(--gold-primary)' : 'rgba(212,175,55,0.04)'),
                            color: isBooked ? 'var(--text-muted)' : (isSelected ? 'var(--text-dark)' : 'var(--text-primary)'),
                            border: '1px solid',
                            borderColor: isBooked ? 'transparent' : (isSelected ? 'var(--gold-primary)' : 'rgba(212,175,55,0.15)'),
                            cursor: isBooked ? 'not-allowed' : 'pointer',
                            fontSize: '0.95rem',
                            fontWeight: 600,
                            textDecoration: isBooked ? 'line-through' : 'none',
                            opacity: isBooked ? 0.3 : 1,
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Slot Button & Cart list */}
                  <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <button
                      type="button"
                      onClick={handleAddToBookingCart}
                      disabled={!selectedDate || !selectedTimeSlot}
                      className="btn btn-primary"
                      style={{
                        width: '100%',
                        padding: '0.8rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem',
                        fontWeight: 600,
                        backgroundColor: (!selectedDate || !selectedTimeSlot) ? 'rgba(255,255,255,0.02)' : 'var(--gold-primary)',
                        color: (!selectedDate || !selectedTimeSlot) ? 'var(--text-muted)' : 'var(--text-dark)',
                        borderColor: (!selectedDate || !selectedTimeSlot) ? 'rgba(255,255,255,0.08)' : 'var(--gold-primary)',
                        opacity: (!selectedDate || !selectedTimeSlot) ? 0.5 : 1,
                        cursor: (!selectedDate || !selectedTimeSlot) ? 'not-allowed' : 'pointer'
                      }}
                    >
                      <Plus size={16} />
                      <span>Seçilen Tarih & Saati Sepete Ekle</span>
                    </button>

                    {bookingCart.length > 0 && (
                      <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                        <h4 style={{ fontSize: '0.85rem', color: 'var(--gold-primary)', textTransform: 'uppercase', marginBottom: '1rem', fontWeight: 600, letterSpacing: '0.05em' }}>
                          Randevu Sepetiniz ({bookingCart.length} Randevu)
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {bookingCart.map((item, idx) => {
                            const totalItemPrice = item.services.reduce((s, svc) => s + svc.price, 0);
                            return (
                              <div 
                                key={item.id} 
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  padding: '1rem',
                                  background: 'rgba(255,255,255,0.02)',
                                  border: '1px solid var(--border-color)',
                                  borderRadius: 'var(--radius-sm)'
                                }}
                              >
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'left' }}>
                                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                    {item.date} @ {item.timeSlot}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Stilist: {item.stylist.name} | Hizmet: {item.services.map(s => s.name).join(', ')}
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--gold-primary)' }}>
                                    {totalItemPrice} TL
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFromBookingCart(item.id)}
                                    style={{
                                      background: 'transparent',
                                      border: 'none',
                                      color: 'var(--danger)',
                                      cursor: 'pointer',
                                      padding: '0.2rem',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      justifyContent: 'center'
                                    }}
                                    title="Randevuyu Sepetten Çıkar"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.75rem', textAlign: 'left' }}>
                          * Farklı bir saatte veya başka bir stilistle randevu eklemek için sol üstten Hizmet/Ekip adımlarına geri dönebilir, sepetinize yeni randevular ekleyebilirsiniz.
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {step === 4 && (
                <motion.div 
                  key="step4" 
                  initial={{ opacity: 0, y: 15 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                >
                  <h2 className="serif-font" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--gold-primary)' }}>
                    Adım 4: Müşteri Bilgileri
                  </h2>
                  
                  {!currentUser && (
                    <div className="glass" style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(212,175,55,0.3)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <AlertCircle size={18} color="var(--gold-primary)" />
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          Zaten üye misiniz? Giriş yaparak randevularınızı daha rahat takip edebilirsiniz.
                        </span>
                      </div>
                      <button 
                        onClick={() => setIsAuthOpen(true)}
                        className="btn btn-secondary"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        <LogIn size={12} />
                        Giriş Yap
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Adınız Soyadınız</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        disabled={!!currentUser} 
                        placeholder="Müşteri adı"
                        required
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Telefon Numaranız</label>
                      <input 
                        type="tel" 
                        className="form-input" 
                        value={phone} 
                        onChange={(e) => setPhone(e.target.value)} 
                        disabled={!!currentUser} 
                        placeholder="05xxxxxxxxx"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Varsa Ek Notlar / İstekler</label>
                    <textarea 
                      className="form-input" 
                      rows={3} 
                      value={notes} 
                      onChange={(e) => setNotes(e.target.value)} 
                      placeholder="Saç yapınızla ilgili veya istediğiniz özel stil hakkında eklemek istedikleriniz..."
                      style={{ resize: 'none' }}
                    />
                  </div>

                  {/* Payment Method Selection */}
                  {homepageSettings?.is_wallet_active !== 0 && (
                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                      <label className="form-label" style={{ marginBottom: '0.75rem', display: 'block' }}>Ödeme Yöntemi</label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(160px, 100%), 1fr))', gap: '1rem' }}>
                        {/* Nakit option */}
                        <div 
                          onClick={() => setPaymentMethod('Nakit')}
                          style={{
                            padding: '1.25rem',
                            borderRadius: 'var(--radius-md)',
                            border: `1px solid ${paymentMethod === 'Nakit' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.06)'}`,
                            backgroundColor: paymentMethod === 'Nakit' ? 'rgba(212,175,55,0.05)' : 'rgba(255,255,255,0.02)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.4rem',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>Nakit (Salonda)</span>
                            <input 
                              type="radio" 
                              name="payment" 
                              checked={paymentMethod === 'Nakit'} 
                              onChange={() => setPaymentMethod('Nakit')}
                              style={{ accentColor: 'var(--gold-primary)' }}
                            />
                          </div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Hizmet sonrası salonda elden ödeme yapın.</span>
                        </div>

                        {/* Cüzdan option */}
                        <div 
                          onClick={() => {
                            if (currentUser && (currentUser.balance ?? 0) >= totalPrice) {
                              setPaymentMethod('Cüzdan');
                            }
                          }}
                          style={{
                            padding: '1.25rem',
                            borderRadius: 'var(--radius-md)',
                            border: `1px solid ${paymentMethod === 'Cüzdan' ? 'var(--gold-primary)' : 'rgba(255,255,255,0.06)'}`,
                            backgroundColor: paymentMethod === 'Cüzdan' ? 'rgba(212,175,55,0.05)' : 'rgba(255,255,255,0.02)',
                            opacity: (currentUser && (currentUser.balance ?? 0) >= totalPrice) ? 1 : 0.5,
                            cursor: (currentUser && (currentUser.balance ?? 0) >= totalPrice) ? 'pointer' : 'not-allowed',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.4rem',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>Gold Cüzdan</span>
                              {currentUser && (
                                <span style={{ fontSize: '0.75rem', color: 'var(--gold-primary)', background: 'rgba(212,175,55,0.1)', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: 600 }}>
                                  {currentUser.balance ?? 0} TL
                                </span>
                              )}
                            </div>
                            <input 
                              type="radio" 
                              name="payment" 
                              disabled={!currentUser || (currentUser.balance ?? 0) < totalPrice}
                              checked={paymentMethod === 'Cüzdan'} 
                              onChange={() => {
                                if (currentUser && (currentUser.balance ?? 0) >= totalPrice) {
                                  setPaymentMethod('Cüzdan');
                                }
                              }}
                              style={{ accentColor: 'var(--gold-primary)' }}
                            />
                          </div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {!currentUser 
                              ? 'Cüzdanla ödemek için üye girişi yapmalısınız.' 
                              : (currentUser.balance ?? 0) < totalPrice 
                                ? 'Cüzdan bakiyeniz bu randevu için yetersiz.' 
                                : 'Bakiyenizden düşülerek anında ödeme yapın.'
                            }
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Final booking summary checklist */}
                  <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.2)' }}>
                    <h3 className="serif-font" style={{ fontSize: '1.15rem', color: 'var(--gold-primary)', marginBottom: '1rem' }}>Randevu Özeti</h3>
                    
                    {bookingCart.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
                        {bookingCart.map((item, idx) => (
                          <div key={item.id} style={{ fontSize: '0.85rem', paddingBottom: '0.75rem', borderBottom: idx < bookingCart.length - 1 ? '1px dashed rgba(255,255,255,0.05)' : 'none' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.2rem', textAlign: 'left' }}>
                              <span>Randevu {idx + 1}: {item.date} @ {item.timeSlot}</span>
                              <span style={{ color: 'var(--gold-primary)' }}>{item.services.reduce((s, svc) => s + svc.price, 0)} TL</span>
                            </div>
                            <div style={{ color: 'var(--text-muted)', textAlign: 'left' }}>
                              Stilist: {item.stylist.name} | Hizmetler: {item.services.map(s => s.name).join(', ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', marginBottom: '1rem' }}>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Seçilen Hizmetler:</span>
                          <span style={{ fontWeight: 600 }}>{selectedServices.map(s => s.name).join(', ')}</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Stilist Uzman:</span>
                          <span style={{ fontWeight: 600 }}>{selectedStylist?.name}</span>
                        </li>
                        <li style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Tarih & Saat:</span>
                          <span style={{ fontWeight: 600 }}>{selectedDate} @ {selectedTimeSlot}</span>
                        </li>
                      </ul>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Toplam Ücret:</span>
                      <span style={{ fontWeight: 700, color: 'var(--gold-primary)', fontSize: '1.2rem' }}>
                        {totalPrice} TL
                      </span>
                    </div>
                  </div>

                  {submitError && (
                    <div style={{ color: 'var(--danger)', fontSize: '0.9rem', textAlign: 'center', marginTop: '1rem', backgroundColor: 'rgba(239,68,68,0.1)', padding: '0.5rem', borderRadius: '4px' }}>
                      {submitError}
                    </div>
                  )}
                </motion.div>
              )}

              {step === 5 && (
                <motion.div 
                  key="step5" 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  style={{ textAlign: 'center', padding: '2rem 0' }}
                >
                  {pendingBooking ? (
                    <>
                      {/* Pending Registration Gate */}
                      <div style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '50%',
                        background: 'rgba(212, 175, 55, 0.05)',
                        border: '2px solid var(--gold-primary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--gold-primary)',
                        marginBottom: '1.5rem'
                      }}>
                        <Lock size={32} />
                      </div>

                      <span className="serif-font" style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', display: 'block' }}>
                        Üyelik Onayı Gerekli
                      </span>
                      
                      <h2 className="serif-font" style={{ fontSize: '2rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                        Randevunuz Hazır!
                      </h2>
                      
                      <p className="text-muted" style={{ maxWidth: '480px', margin: '0 auto 2rem auto', fontSize: '0.95rem', lineHeight: '1.6' }}>
                        Seçtiğiniz tarih ve saat diliminde randevunuzun sisteme kaydedilmesi ve onaylanması için <strong>üye girişi yapmanız veya yeni bir hesap oluşturmanız</strong> gerekmektedir.
                      </p>

                      <div className="glass" style={{ maxWidth: '400px', margin: '0 auto 2.5rem auto', padding: '1.25rem', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.15)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Müşteri:</span>
                          <strong>{pendingBooking.customerName}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Stilist:</span>
                          <strong>{selectedStylist?.name}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Tarih & Saat:</span>
                          <strong>{selectedDate} - {selectedTimeSlot}</strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', maxWidth: '320px', margin: '0 auto' }}>
                        <button onClick={() => setIsAuthOpen(true)} className="btn btn-primary" style={{ width: '100%', padding: '0.8rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                          <LogIn size={16} />
                          Giriş Yap / Üye Ol ve Onayla
                        </button>
                        <button 
                          onClick={() => { 
                            setPendingBooking(null); 
                            localStorage.removeItem('kuafor_pending_booking');
                            setStep(1); 
                          }} 
                          className="btn btn-secondary"
                          style={{ width: '100%' }}
                        >
                          Rezervasyonu İptal Et
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Booking Successful */}
                      <div style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '2px solid #ffffff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        marginBottom: '1.5rem'
                      }}>
                        <CheckCircle2 size={40} />
                      </div>

                      <span className="serif-font" style={{ color: 'var(--gold-primary)', letterSpacing: '0.15em', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', display: 'block' }}>
                        Rezervasyon Başarılı!
                      </span>
                      
                      <h2 className="serif-font" style={{ fontSize: '2rem', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
                        Randevunuz Alındı
                      </h2>
                      
                      <p className="text-muted" style={{ maxWidth: '480px', margin: '0 auto 2rem auto', fontSize: '0.95rem', lineHeight: '1.6' }}>
                        Randevunuz başarıyla sisteme kaydedildi ve onay bekliyor. Yönetici onayından sonra randevunuz kesinleşecektir.
                      </p>

                      <div className="glass" style={{ maxWidth: '400px', margin: '0 auto 2.5rem auto', padding: '1.25rem', borderRadius: 'var(--radius-md)', background: 'rgba(0,0,0,0.15)' }}>
                        {bookingCart.length > 0 ? (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Toplam Randevu:</span>
                              <strong style={{ color: 'var(--gold-primary)' }}>{bookingCart.length} Adet</strong>
                            </div>
                            {bookingCart.map((item, idx) => (
                              <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', fontSize: '0.8rem', textAlign: 'left', marginBottom: idx < bookingCart.length - 1 ? '0.75rem' : 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                                  <span>Randevu {idx + 1}: {item.date}</span>
                                  <span>{item.timeSlot}</span>
                                </div>
                                <div style={{ color: 'var(--text-muted)' }}>
                                  Stilist: {item.stylist.name} | {item.services.map(s => s.name).join(', ')}
                                </div>
                              </div>
                            ))}
                          </>
                        ) : (
                          <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Randevu Kodu:</span>
                              <strong style={{ color: 'var(--gold-primary)' }}>{createdAppointmentId}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Stilist:</span>
                              <strong>{selectedStylist?.name}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                              <span style={{ color: 'var(--text-secondary)' }}>Tarih & Saat:</span>
                              <strong>{selectedDate} - {selectedTimeSlot}</strong>
                            </div>
                          </>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                        <Link href="/" className="btn btn-secondary">
                          Ana Sayfaya Dön
                        </Link>
                        <Link href="/dashboard" className="btn btn-primary">
                          <span>Randevularımı Kontrol Et</span>
                        </Link>
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons bottom */}
            {step < 5 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', marginTop: '2rem' }}>
                <button
                  onClick={handlePrevStep}
                  disabled={step === 1}
                  className="btn btn-secondary"
                  style={{ opacity: step === 1 ? 0.3 : 1, cursor: step === 1 ? 'not-allowed' : 'pointer' }}
                >
                  <ChevronLeft size={16} />
                  Geri
                </button>

                {step < 4 ? (
                  <button
                    onClick={handleNextStep}
                    disabled={(step === 1 && selectedServices.length === 0) || (step === 2 && !selectedStylist) || (step === 3 && (!selectedDate || !selectedTimeSlot))}
                    className="btn btn-primary"
                  >
                    Devam Et
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleBookingSubmit}
                    disabled={!name || !phone}
                    className="btn btn-primary"
                  >
                    Rezervasyonu Tamamla
                    <Check size={16} />
                  </button>
                )}
              </div>
            )}

          </div>
        </div>
      </main>

      <Footer />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </div>
  );
}

export default function BookingWizard() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#0a0908', color: 'var(--gold-primary)' }}>
        Yükleniyor...
      </div>
    }>
      <BookingWizardContent />
    </Suspense>
  );
}
