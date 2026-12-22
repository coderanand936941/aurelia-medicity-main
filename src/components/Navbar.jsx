import { useState } from 'react';
import {
  Phone,
  Ambulance,
  Mail,
  User,
  LogOut,
  Menu,
  X,
  Globe,
  ShieldCheck,
  Database,
  LayoutDashboard,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';

export default function Navbar({ unreadMailCount = 0, announcement = null }) {
  const { lang, setLang, t, route, navigate, setShowAuthModal, setShowEmergencyModal } = useApp();
  const { user, logout, isLiveFirebase } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { key: 'home', label: t.nav.home },
    { key: 'doctors', label: t.nav.doctors },
    { key: 'packages', label: t.nav.packages },
    { key: 'portal', label: t.nav.portal },
    { key: 'mailbox', label: t.nav.mailbox, badge: unreadMailCount },
    { key: 'contact', label: t.nav.contact },
  ];

  const handleNav = (key) => {
    navigate(key);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 no-print">
      {/* Top Emergency & Live Status Strip */}
      <div className="bg-brand-900 text-brand-50 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              24×7 ER
            </span>
            <span className="truncate text-brand-100/90 hidden sm:inline">
              {announcement
                ? lang === 'hi'
                  ? announcement.titleHi || announcement.title
                  : announcement.title
                : HOSPITAL_CONFIG.timings}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              title={
                isLiveFirebase
                  ? 'Connected to Live Firebase Auth & Firestore'
                  : 'Running in local interactive Demo Mode — connect Firebase keys anytime'
              }
              className="hidden md:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/10 text-[11px] font-medium text-brand-100"
            >
              <Database className="w-3 h-3 text-emerald-300" />
              {isLiveFirebase ? 'Live Firestore' : 'Demo Mode'}
            </span>
            <a
              href={`tel:${HOSPITAL_CONFIG.emergencyPhone}`}
              className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-amber-300 transition"
            >
              <Phone className="w-3 h-3" />
              {HOSPITAL_CONFIG.emergencyPhone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Glass Navigation */}
      <div className="glass-nav border-b border-brand-900/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-800 to-brand-600 text-white flex items-center justify-center shadow-soft group-hover:scale-105 transition">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <div>
              <div className="font-display text-lg font-semibold leading-tight text-brand-900 tracking-tight">
                {HOSPITAL_CONFIG.name}
              </div>
              <div className="text-[10px] font-semibold tracking-[0.14em] uppercase text-brand-600">
                NABH · JCI Super-Specialty
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const active = route === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => handleNav(item.key)}
                  className={`relative px-3.5 py-2 rounded-full text-sm font-medium transition ${
                    active
                      ? 'bg-brand-800 text-white shadow-soft'
                      : 'text-brand-900/75 hover:text-brand-900 hover:bg-brand-900/5'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {item.key === 'mailbox' && <Mail className="w-3.5 h-3.5" />}
                    {item.key === 'portal' && <LayoutDashboard className="w-3.5 h-3.5" />}
                    {item.label}
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                        active ? 'bg-amber-400 text-brand-950' : 'bg-red-600 text-white'
                      }`}
                    >
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-brand-900/12 text-xs font-semibold text-brand-900/80 hover:bg-brand-900/5 transition"
              title="Switch English / Hindi"
            >
              <Globe className="w-3.5 h-3.5 text-brand-700" />
              {lang === 'en' ? 'हिं' : 'EN'}
            </button>

            {/* Emergency Trigger */}
            <button
              onClick={() => setShowEmergencyModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold tracking-wide shadow-sm pulse-er transition"
            >
              <Ambulance className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SOS / ER</span>
            </button>

            {/* Auth Button */}
            {user ? (
              <div className="hidden sm:flex items-center gap-1.5 pl-1">
                <button
                  onClick={() => handleNav('portal')}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-900 hover:bg-brand-100 transition"
                >
                  <span className="w-6 h-6 rounded-full bg-brand-800 text-white text-[11px] font-bold flex items-center justify-center">
                    {(user.displayName || 'P').slice(0, 1).toUpperCase()}
                  </span>
                  <span className="text-xs font-semibold max-w-[96px] truncate">
                    {user.displayName?.split(' ')[0]}
                  </span>
                </button>
                <button
                  onClick={logout}
                  title={t.nav.signOut}
                  className="p-2 rounded-full text-brand-900/60 hover:text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-900 hover:bg-brand-800 text-white text-xs font-semibold transition shadow-soft"
              >
                <User className="w-3.5 h-3.5" />
                {t.nav.signIn}
              </button>
            )}

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen((s) => !s)}
              className="lg:hidden p-2 rounded-xl text-brand-900 hover:bg-brand-900/5"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-b border-brand-900/10 shadow-elevated px-4 py-4 space-y-2 animate-fade-up">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleNav(item.key)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  route === item.key
                    ? 'bg-brand-800 text-white'
                    : 'bg-sand text-brand-900'
                }`}
              >
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="pt-2 border-t border-brand-900/10 flex items-center justify-between gap-2">
            <button
              onClick={() => {
                setLang(lang === 'en' ? 'hi' : 'en');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sand text-xs font-semibold"
            >
              <Globe className="w-3.5 h-3.5" />
              {lang === 'en' ? 'हिंदी में देखें' : 'View in English'}
            </button>
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-semibold"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.nav.signOut}
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowAuthModal(true);
                  setMobileOpen(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-900 text-white text-xs font-semibold"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.nav.signIn}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
