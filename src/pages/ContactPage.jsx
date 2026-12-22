import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';
import { submitInquiry } from '../services/dataService';
import { useApp } from '../context/AppContext';

export default function ContactPage({ departments }) {
  const { notify, openMailboxCompose } = useApp();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    departmentId: 'helpdesk',
    subject: '',
    message: '',
  });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await submitInquiry(form);
      setSent(true);
      notify('Inquiry received! Our helpdesk team will contact you shortly.');
    } catch (err) {
      notify(err.message || 'Submission failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
          24×7 Support & Campus Access
        </span>
        <h1 className="font-display text-4xl font-semibold text-brand-900 mt-1">
          Reach Aurelia Medicity anytime
        </h1>
        <p className="text-sm text-brand-900/65 mt-2">
          Inquiries submitted here sync straight into the Admin Portal’s Helpdesk queue.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-brand-900 text-white rounded-3xl p-7 space-y-5 shadow-elevated">
            <h2 className="font-display text-2xl font-semibold">Campus Directory</h2>
            <div className="space-y-4 text-sm text-brand-100">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                <span>{HOSPITAL_CONFIG.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-red-300 shrink-0" />
                <span>
                  <strong className="text-white">{HOSPITAL_CONFIG.emergencyPhone}</strong> (24×7 Emergency)
                  <br />
                  {HOSPITAL_CONFIG.receptionPhone} (Reception)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-amber-300 shrink-0" />
                <span>{HOSPITAL_CONFIG.timings}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-cyan-300 shrink-0" />
                <button
                  onClick={() =>
                    openMailboxCompose({
                      toEmail: HOSPITAL_CONFIG.email,
                      toName: 'Patient Helpdesk',
                      department: 'helpdesk',
                      subject: 'Callback & General Inquiry',
                    })
                  }
                  className="underline underline-offset-4 text-white hover:text-emerald-200"
                >
                  {HOSPITAL_CONFIG.email} (Open Mailbox)
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-brand-900/10 shadow-soft">
            <h3 className="font-bold text-sm text-brand-900 mb-3">Department Desk Extensions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {departments.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-sand flex items-center justify-between gap-2">
                  <span className="font-semibold text-brand-900 truncate">{d.name.split(' & ')[0]}</span>
                  <span className="font-mono text-brand-700 font-bold">Ext {d.phoneExt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-7 sm:p-8 border border-brand-900/10 shadow-soft">
          {sent ? (
            <div className="py-12 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h3 className="font-display text-3xl font-semibold text-brand-900">Message Received!</h3>
              <p className="text-sm text-brand-900/70 max-w-md mx-auto">
                Our helpdesk team will respond via phone or email shortly. Logged-in patients can also track
                direct replies inside the Hospital Mailbox.
              </p>
              <button
                onClick={() => {
                  setSent(false);
                  setForm({ name: '', email: '', phone: '', departmentId: 'helpdesk', subject: '', message: '' });
                }}
                className="px-6 py-2.5 rounded-full bg-brand-800 text-white text-xs font-bold"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 text-brand-800 font-bold text-sm">
                <MessageSquare className="w-4 h-4" /> Callback & General Inquiry Form
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
                <select
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                >
                  <option value="helpdesk">Patient Helpdesk</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                type="text"
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
              <textarea
                required
                rows={5}
                placeholder="How can our hospital team assist you?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-brand-900/15 text-sm resize-none"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-soft"
              >
                <Send className="w-4 h-4" />
                {busy ? 'Sending...' : 'Submit Inquiry'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
