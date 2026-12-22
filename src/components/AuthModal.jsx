import { useState } from 'react';
import { X, Mail, Lock, User, Phone, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';

export default function AuthModal() {
  const { showAuthModal, setShowAuthModal, notify } = useApp();
  const { login, register, loginWithGoogle, loginAsDemoPatient, isLiveFirebase } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ displayName: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!showAuthModal) return null;

  const handleClose = () => {
    setShowAuthModal(false);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        notify('Welcome back! Your portal & mailbox are ready.');
      } else {
        if (!form.displayName.trim()) throw new Error('Please enter your full name.');
        if (form.password.length < 6) throw new Error('Password must be at least 6 characters.');
        await register(form);
        notify('Patient account created with Mailbox enabled!');
      }
      handleClose();
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check details.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async () => {
    setBusy(true);
    setError('');
    try {
      await loginAsDemoPatient();
      notify('Signed in as Demo Patient — explore Appointments, Reports, Billing & Mailbox!');
      handleClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setBusy(true);
    setError('');
    try {
      await loginWithGoogle();
      notify('Signed in with Google successfully.');
      handleClose();
    } catch (err) {
      setError(err.message || 'Google Sign-In failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm animate-fade-up no-print">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-elevated border border-brand-900/10 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white px-7 py-6">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
            {isLiveFirebase ? 'Firebase Auth · Encrypted Portal' : 'Demo Mode · Shared Schema Ready'}
          </div>
          <h2 className="font-display text-2xl font-semibold">
            {mode === 'login' ? 'Sign in to Aurelia Portal' : 'Create Patient Account'}
          </h2>
          <p className="text-xs text-brand-100 mt-1">
            Access OPD tokens, lab reports, billing & your personal hospital mailbox.
          </p>
        </div>

        <div className="p-6 space-y-4">
          {/* 1-Click Demo CTA for GitHub Pages Preview */}
          {!isLiveFirebase && (
            <button
              onClick={handleDemo}
              disabled={busy}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-900 transition group"
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-9 h-9 rounded-xl bg-brand-800 text-white flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold">Instant Demo Patient Login</div>
                  <div className="text-[11px] text-brand-700">
                    {HOSPITAL_CONFIG.demoPatientAccount.displayName} · Preloaded records & mail
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-brand-700 group-hover:translate-x-0.5 transition" />
            </button>
          )}

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-sand">
            <button
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'login' ? 'bg-white text-brand-900 shadow-sm' : 'text-brand-900/60'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 rounded-lg text-xs font-semibold transition ${
                mode === 'register' ? 'bg-white text-brand-900 shadow-sm' : 'text-brand-900/60'
              }`}
            >
              Register Patient
            </button>
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <>
                <div className="relative">
                  <User className="w-4 h-4 text-brand-600 absolute left-3.5 top-3.5" />
                  <input
                    required
                    type="text"
                    placeholder="Full Name"
                    value={form.displayName}
                    onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
                  />
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-brand-600 absolute left-3.5 top-3.5" />
                  <input
                    required
                    type="tel"
                    placeholder="Mobile Number (+91 ...)"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
                  />
                </div>
              </>
            )}

            <div className="relative">
              <Mail className="w-4 h-4 text-brand-600 absolute left-3.5 top-3.5" />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 text-brand-600 absolute left-3.5 top-3.5" />
              <input
                required
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
              />
            </div>

            <button
              disabled={busy}
              type="submit"
              className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold shadow-soft transition disabled:opacity-60"
            >
              {busy ? 'Please wait...' : mode === 'login' ? 'Sign In & Open Portal' : 'Create Account'}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-brand-900/10" />
            <span className="px-3 text-[11px] text-brand-900/45 uppercase font-semibold">or</span>
            <div className="flex-grow border-t border-brand-900/10" />
          </div>

          <button
            onClick={handleGoogle}
            disabled={busy}
            className="w-full py-2.5 rounded-xl border border-brand-900/15 hover:bg-sand text-sm font-semibold text-brand-900 transition flex items-center justify-center gap-2"
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-.9 2.4-2 3.1l3.2 2.5c1.9-1.7 3-4.3 3-7.3 0-.7-.1-1.4-.2-2H12z"
              />
              <path
                fill="#34A853"
                d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1l-3.3 2.5C4.7 19.7 8.1 22 12 22z"
              />
              <path
                fill="#FBBC05"
                d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2L3.1 7.5C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5L6.4 14z"
              />
              <path
                fill="#4285F4"
                d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8.1 2 4.7 4.3 3.1 7.5L6.4 10c.8-2.3 3-4.1 5.6-4.1z"
              />
            </svg>
            Continue with Google
          </button>

          <p className="text-[11px] text-center text-brand-900/50">
            All self-registered accounts start with secure <code className="font-semibold">role: patient</code> per shared Firestore rules.
          </p>
        </div>
      </div>
    </div>
  );
}
