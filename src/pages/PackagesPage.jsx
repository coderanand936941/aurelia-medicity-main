import { useState } from 'react';
import { CheckCircle2, Clock, Sparkles, X, Calendar } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { bookHealthPackage } from '../services/dataService';

export default function PackagesPage({ packages }) {
  const { lang, setShowAuthModal, notify, navigate } = useApp();
  const { user } = useAuth();
  const [category, setCategory] = useState('All');
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    return d.toISOString().split('T')[0];
  });
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);

  const categories = ['All', ...Array.from(new Set(packages.map((p) => p.category)))];
  const visible = category === 'All' ? packages : packages.filter((p) => p.category === category);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!user) {
      setSelectedPkg(null);
      setShowAuthModal(true);
      return;
    }
    setBusy(true);
    try {
      await bookHealthPackage(user, selectedPkg, {
        preferredDate,
        phone: phone || user.phone,
      });
      notify(`${selectedPkg.name} reserved for ${preferredDate}! View in Patient Portal.`);
      setSelectedPkg(null);
      navigate('portal');
    } catch (err) {
      notify(err.message || 'Could not reserve package.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700 inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Preventive Diagnostics
          </span>
          <h1 className="font-display text-4xl font-semibold text-brand-900 mt-1">
            Health Checkup Packages
          </h1>
          <p className="text-sm text-brand-900/65 mt-2">
            Dedicated morning lounges, digital NABL reports pushed straight to your Portal & Mailbox.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                category === cat ? 'bg-brand-900 text-white' : 'bg-sand text-brand-900/75 hover:bg-brand-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((pkg) => (
          <div key={pkg.id} className="card-premium rounded-3xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    pkg.popular ? 'bg-amber-100 text-amber-800' : 'bg-brand-50 text-brand-800'
                  }`}
                >
                  {pkg.popular ? '★ Most Popular' : pkg.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-900/60">
                  <Clock className="w-3.5 h-3.5" /> {pkg.durationHours}
                </span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-brand-900 mt-4">
                {lang === 'hi' ? pkg.nameHi || pkg.name : pkg.name}
              </h3>
              <div className="text-xs font-semibold text-brand-700 mt-1">
                {pkg.testsCount} Parameters · {pkg.fastingRequired ? '10 hr Fasting' : 'No Fasting'}
              </div>
              <p className="text-xs text-brand-900/65 mt-2.5 leading-relaxed">{pkg.description}</p>

              <ul className="mt-4 space-y-2">
                {pkg.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-brand-900/80">
                    <CheckCircle2 className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-brand-900/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] line-through text-brand-900/40">₹{pkg.originalPrice}</div>
                <div className="font-display text-2xl font-semibold text-brand-900">₹{pkg.price}</div>
              </div>
              <button
                onClick={() => {
                  setPhone(user?.phone || '');
                  setSelectedPkg(pkg);
                }}
                className="px-5 py-2.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-bold transition"
              >
                Book Checkup
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedPkg && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-elevated relative animate-fade-up">
            <button onClick={() => setSelectedPkg(null)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-sand">
              <X className="w-4 h-4" />
            </button>
            <div className="text-xs font-bold uppercase tracking-wider text-brand-700">Reserve Package</div>
            <h3 className="font-display text-2xl font-semibold text-brand-900 mt-1">{selectedPkg.name}</h3>
            <p className="text-xs text-brand-900/65 mt-1">₹{selectedPkg.price} · {selectedPkg.testsCount} diagnostic tests</p>
            <form onSubmit={handleBook} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-semibold text-brand-900/70 mb-1">
                  <Calendar className="w-3.5 h-3.5 inline mr-1" /> Preferred Date
                </label>
                <input
                  required
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brand-900/70 mb-1">Contact Number</label>
                <input
                  required
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-bold"
              >
                {busy ? 'Reserving...' : 'Confirm Package Reservation'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
