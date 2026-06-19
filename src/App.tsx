/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Clock, 
  Calendar, 
  Heart, 
  Flame,
  Radio,
  BookOpen,
  LogOut,
  ShieldCheck,
  Mail,
  User,
  Lock,
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import SkincareTracker from './components/SkincareTracker';
import MoodAndCalendar from './components/MoodAndCalendar';
import StudyTimer from './components/StudyTimer';
import AestheticJournal from './components/AestheticJournal';
import LofiMusicWidget from './components/LofiMusicWidget';
import WaterTracker from './components/WaterTracker';
import ActiveQuotes from './components/ActiveQuotes';
import AdminPanel from './components/AdminPanel';
import { playClickSound, playSparkleSound } from './utils/audio';

interface UserProfile {
  name: string;
  email: string;
  picture: string;
  role: 'user' | 'admin';
}

export default function App() {
  const [time, setTime] = useState(new Date());
  const [showWelcomeAlert, setShowWelcomeAlert] = useState(true);
  
  // Auth states
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('teenpulse_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<'user' | 'admin'>('user');
  
  // User normal login states
  const [inputName, setInputName] = useState('');
  const [inputEmail, setInputEmail] = useState('');
  
  // Admin login states
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');

  // Tick the clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Set up Google Identity Services SDK asynchronously
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      try {
        // Initialize the client if needed or run visual Google element
        /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
        const google = (window as any).google;
        if (google && google.accounts && google.accounts.id) {
          google.accounts.id.initialize({
            client_id: 'sample-client-id-for-preview-only.apps.googleusercontent.com',
            callback: (response: any) => {
              // Simulating full secure profile extraction
              if (response && response.credential) {
                const parts = response.credential.split('.');
                if (parts[1]) {
                  try {
                    const payload = JSON.parse(atob(parts[1]));
                    const userLogged: UserProfile = {
                      name: payload.name || "Gen-Z Bestie",
                      email: payload.email || "bestie@gmail.com",
                      picture: payload.picture || `https://api.dicebear.com/7.x/adventurer/svg?seed=${payload.name || 'Sample'}`,
                      role: 'user'
                    };
                    handleLoginSuccess(userLogged);
                  } catch (e) {
                    // Fallback
                  }
                }
              }
            }
          });
          
          google.accounts.id.renderButton(
            document.getElementById('google-signin-btn-container'),
            { theme: 'dark', size: 'large', text: 'signin_with', shape: 'pill' }
          );
        }
      } catch (err) {
        // Silent block in iframe
      }
    };

    return () => {
      script.remove();
    };
  }, []);

  const handleLoginSuccess = (profile: UserProfile) => {
    playSparkleSound();
    setCurrentUser(profile);
    localStorage.setItem('teenpulse_current_user', JSON.stringify(profile));

    // Upsert into master monitoring database
    if (profile.role === 'user') {
      try {
        const saved = localStorage.getItem('teenpulse_users_db');
        const db = saved ? JSON.parse(saved) : [];
        const exists = db.some((u: any) => u.email.toLowerCase() === profile.email.toLowerCase());
        if (!exists) {
          const newUser = {
            email: profile.email,
            name: profile.name,
            mood: "🌟 Vibing",
            progress: "30%",
            notesCount: 1,
            lastActive: "Baru saja aktif"
          };
          db.push(newUser);
          localStorage.setItem('teenpulse_users_db', JSON.stringify(db));
        }
      } catch (err) {
        // catch safe
      }
    }
  };

  const handleSignOut = () => {
    playClickSound();
    setCurrentUser(null);
    localStorage.removeItem('teenpulse_current_user');
    setAdminUsername('');
    setAdminPassword('');
    setAdminError('');
  };

  const handleUserFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputName.trim() || !inputEmail.trim()) {
      alert("Tolong isikan nama lengkap dan email Gmail kamu ya bestie! 💖");
      return;
    }

    if (!inputEmail.includes('@')) {
      alert("Wajib pakai format email Gmail atau email aktif yang valid ya! ✨");
      return;
    }

    const emailSeed = inputEmail.replace(/[^a-zA-Z0-9]/g, '');
    const userLogged: UserProfile = {
      name: inputName.trim(),
      email: inputEmail.trim().toLowerCase(),
      picture: `https://api.dicebear.com/7.x/adventurer/svg?seed=${emailSeed}`,
      role: 'user'
    };
    handleLoginSuccess(userLogged);
  };

  const handleAdminFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUsername.toLowerCase() === 'yeri' && adminPassword === 'yeri123') {
      const adminLogged: UserProfile = {
        name: '👑 Yeri Yerim',
        email: 'yeri@redvelvet.kr',
        picture: 'https://api.dicebear.com/7.x/adventurer/svg?seed=yeri_yeri123',
        role: 'admin'
      };
      handleLoginSuccess(adminLogged);
    } else {
      playClickSound();
      setAdminError('Nge-bug ya? Username / password salah! (Hint: yeri & yeri123)');
    }
  };

  // Format Date in Indonesian Style
  const formatIndonesianDate = (date: Date) => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('id-ID', options);
  };

  const formattedTime = time.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  // Dynamic greeting based on hours
  const getDynamicGreeting = () => {
    const hours = time.getHours();
    if (hours >= 5 && hours < 11) return { text: 'Morning, Bestie! ☀️', sub: 'Waktunya glow up, minum air, & nyalakan musik!' };
    if (hours >= 11 && hours < 15) return { text: 'Siang Kreatif! ⚡', sub: 'Tetap hydrasi & fokus produktivitas belajar!' };
    if (hours >= 15 && hours < 18) return { text: 'Sore Vibe! 🌅', sub: 'Dikit lagi kelar grind, rehat sejenak & dengerin lofi!' };
    return { text: 'Malam Aesthetic! 🌙', sub: 'Refleksikan harimu & jangan skip skincare routine malammu!' };
  };

  const greeting = getDynamicGreeting();

  // If NOT logged in, show the beautiful login screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#07090e] text-white flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Soft Background Neon Glows */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-pink-500/10 blur-[140px] pointer-events-none animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-full bg-purple-500/10 blur-[160px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none" />

        <div className="w-full max-w-md bg-neutral-900/85 backdrop-blur-2xl border border-neutral-800 rounded-3xl p-6 md:p-8 shadow-2xl relative z-10 scale-in-center">
          
          {/* Logo brand centeread */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/15 mb-3.5 hover:rotate-12 transition-all duration-300">
              <Heart className="w-7 h-7 text-white fill-white animate-pulse" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-purple-400 px-3 py-1 bg-purple-500/10 rounded-full border border-purple-500/15 font-mono mb-2">
              TEEN PULSE APPLET 🚀
            </span>
            <h1 className="text-2xl font-black bg-gradient-to-r from-white via-neutral-100 to-neutral-200 bg-clip-text text-transparent tracking-tight">
              Teen Pulse Hub
            </h1>
            <p className="text-xs text-neutral-450 mt-1 max-w-xs leading-relaxed">
              All-in-One GlowUp, Study & Aesthetic Hub. Menata hari, menyegarkan wajah, & menyelaraskan vibe-mu! ✨
            </p>
          </div>

          {/* Toggle Tab login system */}
          <div className="grid grid-cols-2 bg-neutral-950 p-1.5 rounded-2xl border border-neutral-850 mb-6">
            <button
              id="login_tab_user"
              onClick={() => { playClickSound(); setActiveTab('user'); }}
              className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${
                activeTab === 'user' 
                  ? 'bg-neutral-900 border border-neutral-800 text-purple-300 shadow-sm' 
                  : 'text-neutral-500 hover:text-neutral-305'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>GlowUp Member</span>
            </button>
            <button
              id="login_tab_admin"
              onClick={() => { playClickSound(); setActiveTab('admin'); }}
              className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${
                activeTab === 'admin' 
                  ? 'bg-neutral-900 border border-neutral-800 text-pink-300 shadow-sm' 
                  : 'text-neutral-500 hover:text-neutral-305'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Terminal</span>
            </button>
          </div>

          {/* Tab 1: User Login Panel */}
          {activeTab === 'user' && (
            <div className="space-y-5">
              {/* Google Native SDK Button Container */}
              <div className="flex flex-col items-center justify-center py-2 border-b border-neutral-850 pb-5">
                <span className="text-[10px] text-neutral-500 font-mono font-bold uppercase tracking-widest mb-3">
                  SECURE SIGN-IN WITH GOOGLE
                </span>
                
                {/* Genuine visual representation of Google Sign In Button */}
                <div id="google-signin-btn-container" className="mb-2 shrink-0 overflow-hidden rounded-full"></div>
                
                {/* Fallback explanation */}
                <p className="text-[10px] text-neutral-550 leading-relaxed text-center italic mt-1.5">
                  Google Security Sandbox is active! Anda juga bisa mengisi formulir instan di bawah ini dengan email Gmail asli anda.
                </p>
              </div>

              {/* Seamless Form Fallback */}
              <form onSubmit={handleUserFormSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1.5 block">
                    Nama Lengkap / Panggilan Bestie
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                    <input
                      id="user_login_name"
                      type="text"
                      required
                      placeholder="Masukkan nama kerenmu disini..."
                      value={inputName}
                      onChange={(e) => setInputName(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-60	outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1.5 block">
                    Email Gmail Anda
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                    <input
                      id="user_login_email"
                      type="email"
                      required
                      placeholder="contoh: bestie_ambis@gmail.com"
                      value={inputEmail}
                      onChange={(e) => setInputEmail(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-60	outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  id="btn_submit_login_user"
                  type="submit"
                  className="w-full text-xs font-black tracking-wider uppercase py-3.5 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-indigo-500 text-white shadow-lg shadow-purple-500/10 hover:shadow-purple-500/25 border border-purple-400/20 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 animate-spin text-white" />
                  <span>Start Glowing & Studying! ✨</span>
                </button>
              </form>
            </div>
          )}

          {/* Tab 2: Admin Login Panel */}
          {activeTab === 'admin' && (
            <form onSubmit={handleAdminFormSubmit} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-amber-500/5 border border-amber-500/15 mb-2">
                <p className="text-[10px] text-amber-450 leading-relaxed font-mono">
                  🔑 <strong>ADMIN ACCESS:</strong> Masuk untuk melihat live audit monitor user. Username: <code className="text-white bg-neutral-950 px-1 py-0.5 rounded">yeri</code> & Pass: <code className="text-white bg-neutral-950 px-1 py-0.5 rounded">yeri123</code>
                </p>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1.5 block">
                  Admin Security Key
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="admin_login_username"
                    type="text"
                    required
                    placeholder="Masukkan Username Admin..."
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-600 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold mb-1.5 block">
                  Security Passphrase
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="admin_login_password"
                    type="password"
                    required
                    placeholder="Masukkan Security Password..."
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 focus:border-pink-500 focus:ring-1 focus:ring-pink-500 rounded-2xl pl-10 pr-4 py-3 text-xs text-white placeholder-neutral-600 outline-none transition-all"
                  />
                </div>
              </div>

              {adminError && (
                <p className="text-[10px] text-rose-450 font-bold font-mono">
                  ❌ {adminError}
                </p>
              )}

              <button
                id="btn_submit_login_admin"
                type="submit"
                className="w-full text-xs font-black tracking-wider uppercase py-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 hover:border-pink-500/40 text-pink-400 hover:text-pink-300 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Verify Admin System Keys</span>
              </button>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-neutral-850/60 text-center text-[10px] text-neutral-550 flex items-center justify-center gap-1">
            <span>Powered by Security Sandboxing</span>
            <span>•</span>
            <span>Estetik Guarantee 🤝</span>
          </div>

        </div>
      </div>
    );
  }

  // Active user / admin UI
  return (
    <div className="min-h-screen bg-[#07090e] text-white font-sans antialiased overflow-x-hidden selection:bg-pink-500/30 selection:text-white pb-12">
      
      {/* Soft Ambient Pastel/Neon Background Glows */}
      <div className="absolute top-0 left-10 w-96 h-96 rounded-full bg-pink-500/10 blur-[130px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/4 right-10 w-96 h-96 rounded-full bg-purple-500/5 blur-[150px] pointer-events-none" />
      <div className="absolute top-2/3 left-1/3 w-96 h-96 rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 relative z-10 animate-fade-in">
        
        {/* Dynamic Broadcast Announcement Banner */}
        {localStorage.getItem('teenpulse_broadcast_msg') && (
          <div className="mb-6 rounded-3xl bg-gradient-to-r from-pink-500/15 via-purple-500/15 to-indigo-500/15 border border-pink-500/30 p-3.5 flex items-center gap-3 shadow-lg relative overflow-hidden backdrop-blur-md">
            <div className="shrink-0 flex items-center justify-center p-2 rounded-2xl bg-pink-500/10 text-pink-400">
              <Radio className="w-4 h-4 animate-bounce text-pink-400" />
            </div>
            <div className="flex-1 overflow-hidden relative">
              <div id="broadcast_ticker_content" className="whitespace-nowrap text-xs font-semibold tracking-wide text-pink-200 animate-marquee inline-block">
                📢 {localStorage.getItem('teenpulse_broadcast_msg')} — Stay confident, besties! ✨💅🌸
              </div>
            </div>
          </div>
        )}

        {/* Header Ribbon / Welcome Banner */}
        {showWelcomeAlert && currentUser.role !== 'admin' && (
          <div className="mb-6 rounded-3xl bg-gradient-to-r from-purple-500/20 via-pink-500/10 to-indigo-500/20 border border-purple-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400">
                <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" />
              </div>
              <div className="text-center sm:text-left">
                <h4 className="text-sm font-extrabold text-purple-200 tracking-tight">
                  ✨ Welcome, {currentUser.name}! You are in Glow-Up Haven 💅
                </h4>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Semua data skincare, daily logs, & journal anda tersimpan terpisah & aman berdasarkan email <strong>{currentUser.email}</strong>.
                </p>
              </div>
            </div>
            <button
              id="btn_dismiss_welcome"
              onClick={() => {
                playClickSound();
                setShowWelcomeAlert(false);
              }}
              className="px-5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 hover:text-purple-400 hover:border-purple-500/40 transition-all font-bold active:scale-95 cursor-pointer"
            >
              Okay, Let's Glow! ✨
            </button>
          </div>
        )}

        {/* Brand Bar / Navigation Bar */}
        <header className="flex flex-col md:flex-row justify-between items-center bg-neutral-900/40 backdrop-blur-md rounded-3xl border border-neutral-850 p-6 mb-8 gap-6 shadow-md shadow-neutral-950/20">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/10 hover:rotate-6 transition-all duration-305">
              <Heart className="w-6 h-6 text-white fill-white animate-pulse" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[9px] font-bold tracking-widest text-purple-400 px-2.5 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 font-mono">
                {currentUser.role === 'admin' ? 'ADMIN SYSTEM OPERATING 🛡️' : 'MEMBER EXCLUSIVE ACCESS 🌸'}
              </span>
              <h1 className="text-2xl font-black bg-gradient-to-r from-white via-neutral-100 to-neutral-200 bg-clip-text text-transparent leading-none mt-1.5">
                Teen Pulse Desktop
              </h1>
            </div>
          </div>

          {/* Navigation Control & Account info */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            
            <div className="flex items-center gap-2.5 bg-neutral-950/70 py-2 pl-2 pr-4 rounded-2xl border border-neutral-850">
              <img 
                src={currentUser.picture || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser.name}`}
                alt="Profile Avatar"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full border border-purple-500/45 shadow-sm"
              />
              <div className="text-left">
                <span className="text-[11px] font-extrabold text-neutral-100 block max-w-[120px] truncate">{currentUser.name}</span>
                <span className="text-[9px] font-bold font-mono text-neutral-500 block max-w-[120px] truncate">{currentUser.email}</span>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-2.5 bg-neutral-950/50 px-4 py-2.5 rounded-2xl border border-neutral-850">
              <Calendar className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-neutral-400">
                {formatIndonesianDate(time)}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-2.5 bg-neutral-950/50 px-4 py-2.5 rounded-2xl border border-neutral-850 font-mono">
              <Clock className="w-4 h-4 text-pink-400" />
              <span className="text-sm font-bold text-neutral-200 tracking-wider">
                {formattedTime} WIB
              </span>
            </div>

            {/* Logout trigger button */}
            <button
              id="header_logout_btn"
              onClick={handleSignOut}
              className="px-4 py-2.5 rounded-2xl bg-neutral-955 hover:bg-rose-500/10 text-neutral-400 hover:text-rose-400 border border-neutral-850 hover:border-rose-500/30 text-xs font-bold transition-all flex items-center gap-2 active:scale-95 cursor-pointer"
              title="Keluar dari akun Teen Pulse"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>

        </header>

        {/* ADMIN MODE DASHBOARD DIRECTIVES */}
        {currentUser.role === 'admin' ? (
          <div className="animate-fade-in py-2">
            <AdminPanel onBack={handleSignOut} />
          </div>
        ) : (
          /* USER STANDARD DASHBOARD DIRECTIVES */
          <>
            {/* Dynamic Welcome Greeting & Info Panel */}
            <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-3xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent tracking-tight">
                  {greeting.text}
                </h2>
                <p className="text-sm text-neutral-450 mt-1 font-medium">
                  {greeting.sub} Glow up luar dalam itu mandatory demi versi dirimu yang terbaik! 💪💅
                </p>
              </div>

              {/* Quick status pill badges */}
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/25 text-xs font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                  <span>Aesthetic Level Maxed 🌸</span>
                </div>
                
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 text-xs font-semibold">
                  <span>✨ Account Isolated: {currentUser.email}</span>
                </div>
              </div>
            </div>

            {/* Main Bento Grid Board */}
            <main className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              
              {/* Row 1, Box 1: Pomodoro Study Timer [Col: 4] */}
              <section className="col-span-12 md:col-span-6 lg:col-span-4" id="section_timer_pomodoro">
                <StudyTimer />
              </section>

              {/* Row 1, Box 2: Glow-Up Skincare Tracker [Col: 4] */}
              <section className="col-span-12 md:col-span-6 lg:col-span-4" id="section_skincare_tracker">
                <SkincareTracker currentUserEmail={currentUser.email} />
              </section>

              {/* Row 1, Box 3: Mood Tracker & Mini Calendar [Col: 4] */}
              <section className="col-span-12 md:col-span-12 lg:col-span-4" id="section_mood_calendar">
                <MoodAndCalendar currentUserEmail={currentUser.email} />
              </section>

              {/* Row 2, Box 1: Aesthetic Journal notes [Col: 6] */}
              <section className="col-span-12 lg:col-span-6" id="section_aesthetic_journal">
                <AestheticJournal currentUserEmail={currentUser.email} />
              </section>

              {/* Row 2, Box 2: Lo-Fi Audio Widget [Col: 6] */}
              <section className="col-span-12 lg:col-span-6" id="section_lofi_music">
                <LofiMusicWidget />
              </section>

              {/* Row 3, Box 1: Water Tracker [Col: 6] */}
              <section className="col-span-12 md:col-span-6" id="section_water_tracker">
                <WaterTracker currentUserEmail={currentUser.email} />
              </section>

              {/* Row 3, Box 2: Daily Vibe Quotes [Col: 6] */}
              <section className="col-span-12 md:col-span-6" id="section_active_quotes">
                <ActiveQuotes />
              </section>

            </main>
          </>
        )}

        {/* Footer Area */}
        <footer className="mt-14 pt-8 border-t border-neutral-850 flex flex-col md:flex-row items-center justify-between gap-4 text-center text-xs text-neutral-500">
          <div>
            <p className="font-semibold text-neutral-400">
              © 2026 Teen Pulse — Designed for Gen-Z GlowUp & Study Productivity
            </p>
            <p className="mt-1 text-neutral-500">
              Merapikan hari, menata pikiran, menyegarkan kulit. Stay brilliant, bestie! 💅🧠✨
            </p>
          </div>

          <div className="flex gap-4">
            <span className="hover:text-pink-400 transition-colors cursor-default block">No Cap 👑</span>
            <span>•</span>
            <span className="hover:text-emerald-400 transition-colors cursor-default block">Instant Google Security Sync</span>
            <span>•</span>
            <span className="hover:text-indigo-400 transition-colors cursor-default block">Bento Grid Aesthetic Layout</span>
          </div>
        </footer>

      </div>
    </div>
  );
}
