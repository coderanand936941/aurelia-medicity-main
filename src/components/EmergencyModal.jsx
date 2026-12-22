import { useState } from 'react';
import { X, Ambulance, PhoneCall, AlertTriangle, CheckCircle2, MapPin, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';
import { createEmergencyRequest } from '../services/dataService';

export default function EmergencyModal({ stats }) {
  const { showEmergencyModal, setShowEmergencyModal, notify } = useApp();
  const { user } = useAuth();
  const [form, setForm] = useState({
    patientName: user?.displayName || '',
    phone: user?.phone || '',
    type: 'ambulance',
    severity: 'critical',
    location: '',
    landmark: '',
    notes: '',
  });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  if (!showEmergencyModal) return null;

  const handleClose = () => {
    setShowEmergencyModal(false);
    setSubmitted(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const req = await createEmergencyRequest(user, form);
      setSubmitted(req);
      notify(`Emergency alert sent! Tracking code: ${req.trackingCode}`, 'info');
    } catch (err) {
      notify(err.message || 'Could not dispatch request. Please call 108 immediately.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center p-4 bg-red-950/65 backdrop-blur-sm animate-fade-up no-print">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-elevated overflow-hidden border border-red-200">
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 text-white px-6 py-5">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25 transition"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-100">
            <AlertTriangle className="w-4 h-4" />
            24×7 Emergency & Ambulance Command
          </div>
          <h2 className="font-display text-2xl font-semibold mt-1">Instant SOS Dispatch</h2>
          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-red-50">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Avg ER wait: <strong>{stats?.erWaitMinutes ?? 9} mins</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ambulance className="w-3.5 h-3.5" />
              Ready ALS units: <strong>{stats?.ambulancesReady ?? 7}</strong>
            </span>
            <a
              href={`tel:${HOSPITAL_CONFIG.emergencyPhone}`}
              className="inline-flex items-center gap-1 font-bold underline underline-offset-2"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              {HOSPITAL_CONFIG.emergencyPhone}
            </a>
          </div>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="text-center py-4 space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Request Received — Synced to ER Admin Desk
                </div>
                <h3 className="font-display text-3xl font-semibold text-brand-900 mt-1">
                  {submitted.trackingCode}
                </h3>
                <p className="text-sm text-brand-900/70 mt-2">
                  Estimated response ETA: <strong>{submitted.etaMinutes} mins</strong>. Our emergency
                  coordinator will call <strong>{submitted.phone}</strong> immediately.
                </p>
              </div>
              <div className="bg-sand rounded-2xl p-4 text-left text-xs space-y-1.5 text-brand-900/80">
                <div><strong>Type:</strong> {submitted.type.replace('_', ' ').toUpperCase()}</div>
                <div><strong>Severity:</strong> {submitted.severity.toUpperCase()}</div>
                <div><strong>Location:</strong> {submitted.location}</div>
                <div><strong>Status:</strong> <span className="text-amber-700 font-semibold">Requested (Awaiting Dispatch Unit)</span></div>
              </div>
              <div className="flex gap-3">
                <a
                  href={`tel:${HOSPITAL_CONFIG.emergencyPhone}`}
                  className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" /> Call ER Now
                </a>
                <button
                  onClick={handleClose}
                  className="flex-1 py-3 rounded-xl bg-sand hover:bg-brand-100 text-brand-900 text-sm font-semibold"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'ambulance', label: 'Ambulance' },
                  { id: 'er_callback', label: 'ER Callback' },
                  { id: 'trauma_alert', label: 'Trauma Alert' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, type: opt.id })}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                      form.type === opt.id
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-brand-900/80 border-brand-900/15 hover:bg-red-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  placeholder="Patient / Caller Name"
                  value={form.patientName}
                  onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-red-400/40"
                />
                <input
                  required
                  type="tel"
                  placeholder="Active Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-red-400/40"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-900/60 mb-1.5">
                  Severity Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'critical', label: 'Critical (Red)' },
                    { id: 'urgent', label: 'Urgent (Amber)' },
                    { id: 'standard', label: 'Standard' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setForm({ ...form, severity: s.id })}
                      className={`py-2 rounded-xl text-xs font-semibold border transition ${
                        form.severity === s.id
                          ? 'bg-brand-900 text-white border-brand-900'
                          : 'bg-sand/70 text-brand-900/75 border-transparent'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <MapPin className="w-4 h-4 text-red-600 absolute left-3.5 top-3.5" />
                <input
                  required
                  type="text"
                  placeholder="Pickup address / Sector / Hospital gate"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-red-400/40"
                />
              </div>

              <input
                type="text"
                placeholder="Nearby landmark (optional)"
                value={form.landmark}
                onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-red-400/40"
              />

              <textarea
                rows={2}
                placeholder="Brief condition notes (e.g., chest pain, breathlessness, accident)..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-red-400/40 resize-none"
              />

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-soft transition disabled:opacity-60"
              >
                {busy ? 'Alerting ER Command...' : 'Dispatch Emergency Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
