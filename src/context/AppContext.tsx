'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Service, Stylist, Appointment, HomepageSettings, Message } from '@/types';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  services: Service[];
  stylists: Stylist[];
  appointments: Appointment[];
  messages: Message[];
  login: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (name: string, email: string, phone: string, password: string, role?: 'customer' | 'admin') => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  bookAppointment: (data: {
    serviceId: string;
    stylistId: string;
    date: string;
    timeSlot: string;
    notes?: string;
    customerName: string;
    customerPhone: string;
    paymentMethod?: string;
  }) => Promise<{ success: boolean; appointment?: Appointment; error?: string }>;
  updateAppointmentStatus: (appointmentId: string, status: Appointment['status']) => void;
  getStylistById: (id: string) => Stylist | undefined;
  getServiceById: (id: string) => Service | undefined;
  isLoading: boolean;
  homepageSettings: HomepageSettings | null;
  updateHomepageSettings: (settings: Partial<HomepageSettings>) => Promise<{ success: boolean; error?: string }>;
  addService: (service: Omit<Service, 'id'>) => Promise<{ success: boolean; error?: string }>;
  updateService: (id: string, service: Omit<Service, 'id'>) => Promise<{ success: boolean; error?: string }>;
  deleteService: (id: string) => Promise<{ success: boolean; error?: string }>;
  addStylist: (stylist: Omit<Stylist, 'id'>) => Promise<{ success: boolean; error?: string }>;
  updateStylist: (id: string, stylist: Omit<Stylist, 'id'>) => Promise<{ success: boolean; error?: string }>;
  deleteStylist: (id: string) => Promise<{ success: boolean; error?: string }>;
  sendMessage: (senderId: string, receiverId: string, text: string) => Promise<{ success: boolean; message?: Message; error?: string }>;
  markMessagesAsRead: (senderId: string, receiverId: string) => Promise<void>;
  loadBalance: (amount: number) => Promise<{ success: boolean; error?: string }>;
  withdrawBalance: (amount: number) => Promise<{ success: boolean; error?: string }>;
  updateUserBalance: (userId: string, balance: number) => Promise<{ success: boolean; error?: string }>;
}

const playAppointmentSound = () => {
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
    playTone(523.25, now, 0.15);      // C5
    playTone(659.25, now + 0.10, 0.15); // E5
    playTone(783.99, now + 0.20, 0.30); // G5
  } catch (err) {
    console.warn('AudioContext failed to play appointment sound:', err);
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial Static Data
const defaultServices: Service[] = [
  { id: 's1', name: 'Saç Kesimi & Yıkama', price: 400, duration: 40, category: 'HAIR', description: 'Kişiye özel saç kesimi, yıkama ve stil danışmanlığı.' },
  { id: 's2', name: 'Sakal Tasarımı & Bakım', price: 250, duration: 25, category: 'BEARD', description: 'Ustura ile sakal hattı belirleme, tıraş ve sakal yağı bakımı.' },
  { id: 's3', name: 'Premium Kombin (Saç & Sakal)', price: 550, duration: 60, category: 'HAIR', description: 'Saç kesimi, sakal tıraşı, yıkama ve özel maske uygulaması.' },
  { id: 's4', name: 'Cilt Bakımı & Maske', price: 300, duration: 30, category: 'CARE', description: 'Gözenek temizleme, siyah nokta maskesi ve nemlendirici masaj.' },
  { id: 's5', name: 'Saç Boyama (Premium)', price: 800, duration: 90, category: 'STYLING', description: 'Profesyonel saç boyama ve renk tonlama işlemleri.' },
  { id: 's6', name: 'Keratin Bakımı & Fön', price: 600, duration: 45, category: 'CARE', description: 'Saçları güçlendiren keratin yüklemesi ve fön uygulaması.' }
];

const defaultStylists: Stylist[] = [
  { id: 'st1', name: 'Ahmet Yılmaz', specialty: 'Klasik Kesim & Sakal Tasarımı', rating: 4.9, gradient: 'linear-gradient(135deg, #1f2937, #d4af37)' },
  { id: 'st2', name: 'Can Demir', specialty: 'Modern Kesim & Saç Boyama', rating: 4.8, gradient: 'linear-gradient(135deg, #111827, #c5a059)' },
  { id: 'st3', name: 'Emre Kaya', specialty: 'Premium Cilt & Saç Bakımı', rating: 4.9, gradient: 'linear-gradient(135deg, #374151, #8c6d23)' }
];

const defaultAdmin: User = {
  id: 'u-admin',
  name: 'Kadir Yılmaz (Yönetici)',
  email: 'admin@gold.com',
  phone: '05555555555',
  password: 'admin',
  role: 'admin'
};

const defaultUser: User = {
  id: 'u-demo',
  name: 'Mert Aksoy',
  email: 'mert@example.com',
  phone: '05321234567',
  password: 'user123',
  role: 'customer'
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [homepageSettings, setHomepageSettings] = useState<HomepageSettings | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load from local storage and SQLite API endpoints
  useEffect(() => {
    async function initData() {
      try {
        const storedCurrentUser = localStorage.getItem('kuafor_current_user');
        const initialCurrentUser = storedCurrentUser ? JSON.parse(storedCurrentUser) : null;
        setCurrentUser(initialCurrentUser);

        // Fetch all application data from database via API Route Handlers
        const [servicesRes, stylistsRes, appointmentsRes, usersRes, settingsRes, messagesRes] = await Promise.all([
          fetch('/api/services'),
          fetch('/api/stylists'),
          fetch('/api/appointments'),
          fetch('/api/users'),
          fetch('/api/settings'),
          fetch('/api/messages')
        ]);

        const [servs, sts, apps, usrs, settings, msgs] = await Promise.all([
          servicesRes.json(),
          stylistsRes.json(),
          appointmentsRes.json(),
          usersRes.json(),
          settingsRes.json(),
          messagesRes.json()
        ]);

        // Self-healing database check: link guest appointments for already logged-in user by phone or name
        let finalApps = apps;
        if (initialCurrentUser && apps.length > 0) {
          const userPhone = initialCurrentUser.phone.trim();
          const userName = initialCurrentUser.name.trim().toLowerCase();
          
          for (const app of apps) {
            const appPhone = app.customerPhone.trim();
            const appName = app.customerName.trim().toLowerCase();
            if (app.userId === 'guest' && (appPhone === userPhone || appName === userName)) {
              // Update on the database via PATCH API
              await fetch(`/api/appointments/${app.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: initialCurrentUser.id })
              });
              app.userId = initialCurrentUser.id;
            }
          }
        }

        setServices(servs);
        setStylists(sts);
        setAppointments(finalApps);
        setUsers(usrs);
        if (initialCurrentUser && usrs && Array.isArray(usrs)) {
          const freshUser = usrs.find((u: User) => u.id === initialCurrentUser.id);
          if (freshUser) {
            setCurrentUser(freshUser);
            localStorage.setItem('kuafor_current_user', JSON.stringify(freshUser));
          }
        }
        setHomepageSettings(settings);
        setMessages(msgs);
      } catch (e) {
        console.error('Failed to load initial data from SQLite APIs', e);
      } finally {
        setIsLoading(false);
      }
    }

    initData();
  }, []);

  // Dynamically set HTML Document/Tab Title based on site_logo_title setting
  useEffect(() => {
    if (typeof window !== 'undefined' && homepageSettings?.site_logo_title) {
      document.title = homepageSettings.site_logo_title;
    }
  }, [homepageSettings]);

  // Poll for new messages every 3 seconds to simulate real-time chat
  useEffect(() => {
    let intervalId: NodeJS.Timeout;
    
    const pollMessages = async () => {
      try {
        const response = await fetch('/api/messages');
        if (!response.ok) return;
        const data = await response.json();
        if (Array.isArray(data)) {
          // Only update state if length or message content differs to avoid unnecessary re-renders
          setMessages(prev => {
            if (data.length < prev.length) {
              return prev;
            }
            if (prev.length !== data.length) {
              return data;
            }
            // Check if any message text/read status changed
            const changed = data.some((msg, idx) => 
              msg.id !== prev[idx].id || 
              msg.isRead !== prev[idx].isRead || 
              msg.text !== prev[idx].text
            );
            return changed ? data : prev;
          });
        }
      } catch (err) {
        // Silent catch: suppress network connection errors in console during local server restarts
      }
    };

    if (!isLoading) {
      intervalId = setInterval(pollMessages, 750);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLoading]);

  // Poll for new appointments every 3 seconds for admin to play a sound and sync list
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const pollAppointments = async () => {
      try {
        const response = await fetch('/api/appointments');
        if (!response.ok) return;
        const data = await response.json();
        if (Array.isArray(data)) {
          setAppointments(prev => {
            // Check if there is a new appointment that wasn't in the list
            if (data.length > prev.length && prev.length > 0) {
              const prevIds = new Set(prev.map(a => a.id));
              const newAppointments = data.filter(a => !prevIds.has(a.id));
              if (newAppointments.length > 0) {
                // Play notification sound!
                playAppointmentSound();
              }
            }
            // Only update state if length or content changes
            if (prev.length !== data.length) {
              return data;
            }
            const changed = data.some((app, idx) =>
              app.id !== prev[idx].id ||
              app.status !== prev[idx].status ||
              app.date !== prev[idx].date ||
              app.timeSlot !== prev[idx].timeSlot
            );
            return changed ? data : prev;
          });
        }
      } catch (err) {
        // Silent catch
      }
    };

    if (!isLoading && currentUser && currentUser.role === 'admin') {
      intervalId = setInterval(pollAppointments, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLoading, currentUser]);

  // Poll for current user data every 3 seconds to keep balance updated
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const pollCurrentUser = async () => {
      if (!currentUser) return;
      try {
        const response = await fetch('/api/users');
        if (!response.ok) return;
        const usrs = await response.json();
        if (Array.isArray(usrs)) {
          const freshUser = usrs.find((u: User) => u.id === currentUser.id);
          if (freshUser && freshUser.balance !== currentUser.balance) {
            setCurrentUser(freshUser);
            localStorage.setItem('kuafor_current_user', JSON.stringify(freshUser));
          }
        }
      } catch (err) {
        // Silent catch
      }
    };

    if (!isLoading && currentUser) {
      intervalId = setInterval(pollCurrentUser, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLoading, currentUser?.id]);

  // Poll for settings every 3 seconds to sync wallet status and other configs in real-time
  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const pollSettings = async () => {
      try {
        const response = await fetch('/api/settings');
        if (!response.ok) return;
        const data = await response.json();
        if (data && data.id === 'homepage') {
          setHomepageSettings(prev => {
            if (!prev) return data;
            const changed = Object.keys(data).some(key => data[key] !== (prev as any)[key]);
            return changed ? data : prev;
          });
        }
      } catch (err) {
        // Silent catch
      }
    };

    if (!isLoading) {
      intervalId = setInterval(pollSettings, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isLoading]);

  const sendMessage = async (senderId: string, receiverId: string, text: string): Promise<{ success: boolean; message?: Message; error?: string }> => {
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId, receiverId, text })
      });
      const data = await response.json();
      if (data.success && data.message) {
        setMessages(prev => [...prev, data.message]);
        return { success: true, message: data.message };
      }
      return { success: false, error: data.error || 'Mesaj gönderilemedi.' };
    } catch (err) {
      console.error('Send message API error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const markMessagesAsRead = async (senderId: string, receiverId: string) => {
    try {
      const response = await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId, receiverId })
      });
      const data = await response.json();
      if (data.success) {
        setMessages(prev => prev.map(msg => 
          msg.senderId === senderId && msg.receiverId === receiverId ? { ...msg, isRead: 1 } : msg
        ));
      }
    } catch (err) {
      console.error('Mark messages as read error:', err);
    }
  };

  const linkGuestAppointments = async (userId: string, phone: string, name: string) => {
    const normalizedPhone = phone.trim();
    const normalizedName = name.trim().toLowerCase();
    
    setAppointments(prevAppointments => {
      const updated = prevAppointments.map(app => {
        const appPhone = app.customerPhone.trim();
        const appName = app.customerName.trim().toLowerCase();
        if (app.userId === 'guest' && (appPhone === normalizedPhone || appName === normalizedName)) {
          // Fire and forget PATCH request to SQLite database
          fetch(`/api/appointments/${app.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId })
          }).catch(err => console.error('Failed to link guest appointment on server:', err));
          
          return { ...app, userId };
        }
        return app;
      });
      return updated;
    });
  };

  const login = async (identifier: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem('kuafor_current_user', JSON.stringify(data.user));
        await linkGuestAppointments(data.user.id, data.user.phone, data.user.name);
        
        // Refresh users list
        const usersRes = await fetch('/api/users');
        const usrs = await usersRes.json();
        setUsers(usrs);

        return { success: true };
      }
      return { success: false, error: data.error || 'Giriş yapılamadı.' };
    } catch (err) {
      console.error('Login API error:', err);
      return { success: false, error: 'Sunucuyla bağlantı kurulamadı.' };
    }
  };

  const signup = async (name: string, email: string, phone: string, password: string, role: 'customer' | 'admin' = 'customer'): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, role })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem('kuafor_current_user', JSON.stringify(data.user));
        await linkGuestAppointments(data.user.id, data.user.phone, data.user.name);
        
        // Refresh users list
        const usersRes = await fetch('/api/users');
        const usrs = await usersRes.json();
        setUsers(usrs);

        return { success: true };
      }
      return { success: false, error: data.error || 'Kayıt işlemi başarısız.' };
    } catch (err) {
      console.error('Signup API error:', err);
      return { success: false, error: 'Sunucuyla bağlantı kurulamadı.' };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('kuafor_current_user');
  };

  const bookAppointment = async (data: {
    serviceId: string;
    stylistId: string;
    date: string;
    timeSlot: string;
    notes?: string;
    customerName: string;
    customerPhone: string;
    paymentMethod?: string;
  }): Promise<{ success: boolean; appointment?: Appointment; error?: string }> => {
    // Check if slot is already booked for this stylist
    const isBooked = appointments.some(
      app => app.stylistId === data.stylistId && 
             app.date === data.date && 
             app.timeSlot === data.timeSlot && 
             app.status !== 'CANCELLED'
    );

    if (isBooked) {
      return { success: false, error: 'Bu tarih ve saat dilimi seçilen stilist için zaten dolu.' };
    }

    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser ? currentUser.id : 'guest',
          customerName: data.customerName,
          customerPhone: data.customerPhone,
          serviceId: data.serviceId,
          stylistId: data.stylistId,
          date: data.date,
          timeSlot: data.timeSlot,
          notes: data.notes,
          paymentMethod: data.paymentMethod || 'Nakit'
        })
      });
      const resData = await response.json();
      if (resData.success && resData.appointment) {
        setAppointments(prev => [resData.appointment, ...prev]);
        return { success: true, appointment: resData.appointment };
      }
      return { success: false, error: resData.error || 'Randevu alınamadı.' };
    } catch (err) {
      console.error('Book appointment API error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const updateAppointmentStatus = async (appointmentId: string, status: Appointment['status']) => {
    try {
      const response = await fetch(`/api/appointments/${appointmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const data = await response.json();
      if (data.success && data.appointment) {
        setAppointments(prev => prev.map(app => 
          app.id === appointmentId ? data.appointment : app
        ));
      }
    } catch (err) {
      console.error('Update appointment status API error:', err);
    }
  };

  const getStylistById = (id: string) => stylists.find(st => st.id === id);
  const getServiceById = (id: string) => services.find(s => s.id === id);

  const updateHomepageSettings = async (newSettings: Partial<HomepageSettings>): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      const data = await response.json();
      if (data.success && data.settings) {
        setHomepageSettings(data.settings);
        return { success: true };
      }
      return { success: false, error: data.error || 'Ayarlar güncellenemedi.' };
    } catch (err) {
      console.error('Update settings API error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const addService = async (service: Omit<Service, 'id'>): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(service)
      });
      const data = await response.json();
      if (data.success && data.service) {
        setServices(prev => [...prev, data.service]);
        return { success: true };
      }
      return { success: false, error: data.error || 'Hizmet eklenemedi.' };
    } catch (err) {
      console.error('Add service error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const updateService = async (id: string, service: Omit<Service, 'id'>): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`/api/services/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(service)
      });
      const data = await response.json();
      if (data.success && data.service) {
        setServices(prev => prev.map(s => s.id === id ? data.service : s));
        return { success: true };
      }
      return { success: false, error: data.error || 'Hizmet güncellenemedi.' };
    } catch (err) {
      console.error('Update service error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const deleteService = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`/api/services/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setServices(prev => prev.filter(s => s.id !== id));
        return { success: true };
      }
      return { success: false, error: data.error || 'Hizmet silinemedi.' };
    } catch (err) {
      console.error('Delete service error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const addStylist = async (stylist: Omit<Stylist, 'id'>): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/stylists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stylist)
      });
      const data = await response.json();
      if (data.success && data.stylist) {
        setStylists(prev => [...prev, data.stylist]);
        return { success: true };
      }
      return { success: false, error: data.error || 'Ekip üyesi eklenemedi.' };
    } catch (err) {
      console.error('Add stylist error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const updateStylist = async (id: string, stylist: Omit<Stylist, 'id'>): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`/api/stylists/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(stylist)
      });
      const data = await response.json();
      if (data.success && data.stylist) {
        setStylists(prev => prev.map(st => st.id === id ? data.stylist : st));
        return { success: true };
      }
      return { success: false, error: data.error || 'Ekip üyesi güncellenemedi.' };
    } catch (err) {
      console.error('Update stylist error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const deleteStylist = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`/api/stylists/${id}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setStylists(prev => prev.filter(st => st.id !== id));
        return { success: true };
      }
      return { success: false, error: data.error || 'Ekip üyesi silinemedi.' };
    } catch (err) {
      console.error('Delete stylist error:', err);
      return { success: false, error: 'Sunucu hatası oluştu.' };
    }
  };

  const loadBalance = async (amount: number): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Oturum açmalısınız.' };
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'load_balance', userId: currentUser.id, amount })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem('kuafor_current_user', JSON.stringify(data.user));
        setUsers(prev => prev.map(u => u.id === data.user.id ? data.user : u));
        return { success: true };
      }
      return { success: false, error: data.error || 'Bakiye yüklenemedi.' };
    } catch (err) {
      return { success: false, error: 'Bağlantı hatası.' };
    }
  };

  const withdrawBalance = async (amount: number): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Oturum açmalısınız.' };
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'withdraw_balance', userId: currentUser.id, amount })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem('kuafor_current_user', JSON.stringify(data.user));
        setUsers(prev => prev.map(u => u.id === data.user.id ? data.user : u));
        return { success: true };
      }
      return { success: false, error: data.error || 'Para çekme başarısız oldu.' };
    } catch (err) {
      return { success: false, error: 'Bağlantı hatası.' };
    }
  };

  const updateUserBalance = async (userId: string, balance: number): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_balance', userId, balance })
      });
      const data = await response.json();
      if (data.success && data.user) {
        setUsers(prev => prev.map(u => u.id === userId ? data.user : u));
        if (currentUser && currentUser.id === userId) {
          setCurrentUser(data.user);
          localStorage.setItem('kuafor_current_user', JSON.stringify(data.user));
        }
        return { success: true };
      }
      return { success: false, error: data.error || 'Bakiye güncellenemedi.' };
    } catch (err) {
      return { success: false, error: 'Bağlantı hatası.' };
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        services,
        stylists,
        appointments,
        login,
        signup,
        logout,
        bookAppointment,
        updateAppointmentStatus,
        getStylistById,
        getServiceById,
        isLoading,
        homepageSettings,
        updateHomepageSettings,
        addService,
        updateService,
        deleteService,
        addStylist,
        updateStylist,
        deleteStylist,
        messages,
        sendMessage,
        markMessagesAsRead,
        loadBalance,
        withdrawBalance,
        updateUserBalance
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
