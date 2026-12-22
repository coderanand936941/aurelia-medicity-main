import { useState, useEffect, useMemo } from 'react';
import {
  CalendarCheck,
  FileText,
  CreditCard,
  Mail,
  User,
  Printer,
  Video,
  XCircle,
  CheckCircle2,
  Clock,
  Ambulance,
  Package,
  ShieldCheck,
  Download,
  ChevronDown,
  ChevronUp,
  Save,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  cancelAppointment,
  getMyAppointments,
  getMyEmergencyRequests,
  getMyInvoices,
  getMyMedicalRecords,
  getMyPackageBookings,
  submitInvoicePaymentReference,
} from '../services/dataService';

const STATUS_BADGE = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'checked-in': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'in-consultation': 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unpaid: 'bg-amber-50 text-amber-700 border-amber-200',
  pending_verification: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  normal: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  attention: 'bg-amber-50 text-amber-700 border-amber-200',
  critical: 'bg-red-50 text-red-700 border-red-200',
  active: 'bg-blue-50 text-blue-700 border-blue-200',
  requested: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function PortalPage({ unreadMailCount = 0, onDataChanged }) {
  const { navigate, openBooking, setShowAuthModal, notify } = useApp();
  const { user, saveProfile, isLiveFirebase } = useAuth();
  const [tab, setTab] = useState('overview');
  const [appointments, setAppointments] = useState([]);
  const [records, setRecords] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedRecord, setExpandedRecord] = useState(null);
  const [printableToken, setPrintableToken] = useState(null);
  const [profileForm, setProfileForm] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAll = async () => {
    if (!user?.uid) return;
    setLoading(true);
    try {
      const [apts, recs, invs, pkgs, ers] = await Promise.all([
        getMyAppointments(user.uid).catch(() => []),
        getMyMedicalRecords(user.uid).catch(() => []),
        getMyInvoices(user.uid).catch(() => []),
        getMyPackageBookings(user.uid).catch(() => []),
        getMyEmergencyRequests(user.uid).catch(() => []),
      ]);
      setAppointments(apts);
      setRecords(recs);
      setInvoices(invs);
      setPackages(pkgs);
      setEmergencies(ers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    if (user) {
      setProfileForm({
        displayName: user.displayName || '',
        phone: user.phone || '',
        bloodGroup: user.bloodGroup || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: user.gender || '',
        address: user.address || '',
        emergencyContact: user.emergencyContact || '',
        allergiesText: (user.allergies || []).join(', '),
      });
    }
  }, [user?.uid]);

  const upcomingApts = useMemo(
    () => appointments.filter((a) => ['confirmed', 'pending', 'checked-in', 'in-consultation'].includes(a.status)),
    [appointments]
  );

  const pendingAmount = useMemo(
    () => invoices.filter((i) => i.status === 'unpaid').reduce((sum, i) => sum + (Number(i.total) || 0), 0),
    [invoices]
  );

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-brand-100 text-brand-800 flex items-center justify-center">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="font-display text-4xl font-semibold text-brand-900">Your Personal Patient Portal</h1>
        <p className="text-sm text-brand-900/70 max-w-lg mx-auto">
          Sign in (or click Instant Demo Patient Login) to access digital OPD tokens, lab reports,
          prescriptions, billing invoices, health profile, and your hospital mailbox.
        </p>
        <button
          onClick={() => setShowAuthModal(true)}
          className="px-7 py-3.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-sm font-bold shadow-glow transition"
        >
          Sign In / Try Demo Patient
        </button>
      </div>
    );
  }

  const handleCancel = async (apt) => {
    try {
      await cancelAppointment(apt);
      notify(`Cancelled token ${apt.tokenCode} and released slot.`);
      await loadAll();
      onDataChanged?.();
    } catch (err) {
      notify(err.message || 'Could not cancel appointment.', 'error');
    }
  };

  const handlePayInvoice = async (inv) => {
    try {
      const ref = `UPI${Math.floor(100000000 + Math.random() * 899999999)}`;
      const res = await submitInvoicePaymentReference(inv.id, {
        paymentMethod: isLiveFirebase ? 'UPI / Online (Pending Verification)' : 'UPI (Demo)',
        paymentReference: ref,
      });
      notify(
        res.status === 'paid'
          ? `Invoice ${inv.invoiceNumber} marked Paid (Ref: ${ref})!`
          : `Payment reference ${ref} sent to Billing Admin for verification.`
      );
      await loadAll();
    } catch (err) {
      notify(err.message || 'Payment update failed.', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await saveProfile({
        displayName: profileForm.displayName.trim(),
        phone: profileForm.phone.trim(),
        bloodGroup: profileForm.bloodGroup || null,
        dateOfBirth: profileForm.dateOfBirth || null,
        gender: profileForm.gender || null,
        address: profileForm.address?.trim() || null,
        emergencyContact: profileForm.emergencyContact?.trim() || null,
        allergies: (profileForm.allergiesText || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      notify('Health profile updated securely.');
    } catch (err) {
      notify(err.message || 'Failed to save profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ShieldCheck },
    { id: 'appointments', label: `Appointments (${appointments.length})`, icon: CalendarCheck },
    { id: 'records', label: `Lab & Rx (${records.length})`, icon: FileText },
    { id: 'billing', label: `Billing (${invoices.length})`, icon: CreditCard },
    { id: 'requests', label: 'Packages & ER', icon: Package },
    { id: 'profile', label: 'Health Profile', icon: User },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-7">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-brand-900 via-brand-800 to-teal-800 text-white rounded-[28px] p-6 sm:p-8 shadow-elevated flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur font-display text-2xl font-semibold flex items-center justify-center">
            {(user.displayName || 'P').slice(0, 1).toUpperCase()}
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300">
              Patient Portal · Role: {user.role || 'patient'}
            </div>
            <h1 className="font-display text-3xl font-semibold mt-0.5">
              Welcome, {user.displayName}
            </h1>
            <div className="text-xs text-brand-100 mt-1">{user.email} · {user.phone || 'Add phone in Profile'}</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => openBooking(null)}
            className="px-5 py-2.5 rounded-full bg-white text-brand-900 text-xs font-bold hover:bg-brand-50 transition"
          >
            + Book OPD
          </button>
          <button
            onClick={() => navigate('mailbox')}
            className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold border border-white/20 transition inline-flex items-center gap-1.5"
          >
            <Mail className="w-3.5 h-3.5" />
            Mailbox {unreadMailCount > 0 && `(${unreadMailCount})`}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-print">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
              tab === t.id
                ? 'bg-brand-900 text-white shadow-soft'
                : 'bg-white border border-brand-900/10 text-brand-900/70 hover:bg-brand-50'
            }`}
          >
            <t.icon className="w-3.5 h-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {loading && <div className="text-sm text-brand-900/60 py-4">Syncing your records...</div>}

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Upcoming Visits', val: upcomingApts.length, sub: 'Confirmed OPD tokens', color: 'text-brand-800', go: 'appointments' },
              { label: 'Unread Mail', val: unreadMailCount, sub: 'In hospital mailbox', color: 'text-cyan-800', go: 'mailbox_route' },
              { label: 'Health Records', val: records.length, sub: 'Lab reports & Rx', color: 'text-emerald-700', go: 'records' },
              { label: 'Pending Dues', val: `₹${pendingAmount}`, sub: 'Open billing invoices', color: pendingAmount > 0 ? 'text-amber-700' : 'text-emerald-700', go: 'billing' },
            ].map((k) => (
              <button
                key={k.label}
                onClick={() => (k.go === 'mailbox_route' ? navigate('mailbox') : setTab(k.go))}
                className="card-premium rounded-2xl p-5 text-left"
              >
                <div className="text-xs font-semibold text-brand-900/60">{k.label}</div>
                <div className={`font-display text-3xl font-semibold mt-1.5 ${k.color}`}>{k.val}</div>
                <div className="text-[11px] text-brand-900/50 mt-1">{k.sub}</div>
              </button>
            ))}
          </div>

          {upcomingApts[0] && (
            <div className="bg-white rounded-3xl p-6 border border-brand-200 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Next Confirmed Appointment
                </span>
                <h3 className="font-display text-2xl font-semibold text-brand-900">
                  {upcomingApts[0].doctorName} — {upcomingApts[0].tokenCode}
                </h3>
                <p className="text-sm text-brand-900/70">
                  {upcomingApts[0].departmentName} · {upcomingApts[0].date} at {upcomingApts[0].timeSlot} · Queue #{upcomingApts[0].queuePosition}
                </p>
              </div>
              <div className="flex gap-2.5 shrink-0">
                <button
                  onClick={() => setPrintableToken(upcomingApts[0])}
                  className="px-4 py-2.5 rounded-full bg-brand-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Token Pass
                </button>
                <button
                  onClick={() => setTab('appointments')}
                  className="px-4 py-2.5 rounded-full bg-sand text-brand-900 text-xs font-bold"
                >
                  Manage
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* APPOINTMENTS */}
      {tab === 'appointments' && (
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-brand-900/10">
              <p className="text-sm text-brand-900/65">No appointments yet.</p>
              <button
                onClick={() => openBooking(null)}
                className="mt-4 px-5 py-2.5 rounded-full bg-brand-800 text-white text-xs font-bold"
              >
                Book First OPD
              </button>
            </div>
          ) : (
            appointments.map((apt) => (
              <div key={apt.id} className="card-premium rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold bg-brand-900 text-white px-2.5 py-1 rounded-lg">
                      {apt.tokenCode}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border capitalize ${STATUS_BADGE[apt.status] || 'bg-slate-100'}`}>
                      {apt.status}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sand text-[11px] font-semibold text-brand-900 capitalize">
                      {apt.mode}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-brand-900">{apt.doctorName}</h3>
                  <div className="text-xs text-brand-700 font-medium">{apt.departmentName}</div>
                  <div className="text-xs text-brand-900/65 flex flex-wrap gap-3 pt-1">
                    <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {apt.date} at {apt.timeSlot}</span>
                    <span>Queue #{apt.queuePosition}</span>
                    <span>Fee: ₹{apt.consultationFee}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setPrintableToken(apt)}
                    className="px-3.5 py-2 rounded-full bg-sand hover:bg-brand-100 text-brand-900 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Slip
                  </button>
                  {apt.videoLink && apt.status !== 'cancelled' && (
                    <a
                      href={apt.videoLink}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-full bg-cyan-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Video className="w-3.5 h-3.5" /> Join Video
                    </a>
                  )}
                  {['confirmed', 'pending'].includes(apt.status) && (
                    <button
                      onClick={() => handleCancel(apt)}
                      className="px-3.5 py-2 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* LAB REPORTS & PRESCRIPTIONS */}
      {tab === 'records' && (
        <div className="space-y-4">
          {records.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-brand-900/10 text-sm text-brand-900/65">
              No lab reports or prescriptions uploaded yet. Records added in the Admin Website appear here automatically.
            </div>
          ) : (
            records.map((rec) => {
              const open = expandedRecord === rec.id;
              return (
                <div key={rec.id} className="bg-white rounded-3xl border border-brand-900/10 shadow-soft overflow-hidden">
                  <button
                    onClick={() => setExpandedRecord(open ? null : rec.id)}
                    className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-sand/40 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-brand-100 text-brand-800">
                          {rec.type.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${STATUS_BADGE[rec.status] || 'bg-slate-100'}`}>
                          {rec.status}
                        </span>
                        <span className="text-[11px] text-brand-900/50">{rec.date}</span>
                      </div>
                      <h3 className="font-bold text-base text-brand-900">{rec.title}</h3>
                      <div className="text-xs text-brand-700">{rec.doctorName} · {rec.departmentName}</div>
                    </div>
                    {open ? <ChevronUp className="w-5 h-5 text-brand-700" /> : <ChevronDown className="w-5 h-5 text-brand-700" />}
                  </button>

                  {open && (
                    <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-brand-900/8 space-y-4">
                      <p className="text-xs sm:text-sm text-brand-900/75 bg-sand/70 p-4 rounded-2xl leading-relaxed">
                        <strong>Clinical Summary:</strong> {rec.summary}
                      </p>

                      {rec.type === 'prescription' ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-brand-50 text-brand-900 uppercase tracking-wider text-[10px]">
                              <tr>
                                <th className="p-3 rounded-l-xl">Medicine</th>
                                <th className="p-3">Dosage</th>
                                <th className="p-3">Frequency</th>
                                <th className="p-3 rounded-r-xl">Duration</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-900/8">
                              {(rec.items || []).map((m, i) => (
                                <tr key={i}>
                                  <td className="p-3 font-bold text-brand-900">{m.medicine}</td>
                                  <td className="p-3">{m.dosage}</td>
                                  <td className="p-3">{m.frequency}</td>
                                  <td className="p-3">{m.duration}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-brand-50 text-brand-900 uppercase tracking-wider text-[10px]">
                              <tr>
                                <th className="p-3 rounded-l-xl">Parameter</th>
                                <th className="p-3">Result</th>
                                <th className="p-3">Reference</th>
                                <th className="p-3 rounded-r-xl">Flag</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-900/8">
                              {(rec.items || []).map((it, i) => (
                                <tr key={i}>
                                  <td className="p-3 font-semibold text-brand-900">{it.label}</td>
                                  <td className="p-3 font-bold">{it.value} <span className="font-normal text-brand-900/50">{it.unit}</span></td>
                                  <td className="p-3 text-brand-900/60">{it.range}</td>
                                  <td className="p-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      it.flag === 'Normal' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-100 text-amber-800'
                                    }`}>
                                      {it.flag}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div className="flex justify-end">
                        <button
                          onClick={() => window.print()}
                          className="px-4 py-2 rounded-full bg-brand-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" /> Print / Save PDF
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* BILLING */}
      {tab === 'billing' && (
        <div className="space-y-4">
          {invoices.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-brand-900/10 text-sm text-brand-900/65">
              No invoices issued yet.
            </div>
          ) : (
            invoices.map((inv) => (
              <div key={inv.id} className="card-premium rounded-3xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-brand-800">{inv.invoiceNumber}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${STATUS_BADGE[inv.status] || 'bg-slate-100'}`}>
                        {inv.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="font-bold text-base text-brand-900 mt-1">{inv.description}</h3>
                    <div className="text-[11px] text-brand-900/55">
                      Issued: {inv.issuedDate} · Due: {inv.dueDate}
                      {inv.paymentReference && ` · Ref: ${inv.paymentReference}`}
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <div className="text-[11px] text-brand-900/50">Total Amount</div>
                    <div className="font-display text-2xl font-semibold text-brand-900">₹{inv.total}</div>
                  </div>
                </div>

                <div className="bg-sand/70 rounded-2xl p-4 space-y-1.5 text-xs">
                  {(inv.items || []).map((line, i) => (
                    <div key={i} className="flex justify-between">
                      <span>{line.name} × {line.qty}</span>
                      <span className="font-semibold">₹{line.amount}</span>
                    </div>
                  ))}
                  {inv.discount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount</span>
                      <span>−₹{inv.discount}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap justify-end gap-2.5">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-full bg-sand text-brand-900 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Receipt
                  </button>
                  {inv.status === 'unpaid' && (
                    <button
                      onClick={() => handlePayInvoice(inv)}
                      className="px-5 py-2 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {isLiveFirebase ? 'Submit Payment Ref' : 'Pay Online (Demo)'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PACKAGES & EMERGENCY REQUESTS */}
      {tab === 'requests' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-brand-900/10 shadow-soft space-y-4">
            <h3 className="font-display text-xl font-semibold text-brand-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-brand-700" /> Health Package Bookings
            </h3>
            {packages.length === 0 ? (
              <p className="text-xs text-brand-900/60">No package reservations yet.</p>
            ) : (
              packages.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-sand flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-brand-900">{p.packageName}</div>
                    <div className="text-brand-900/60">Date: {p.preferredDate} · ₹{p.price}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white font-bold uppercase text-[10px]">{p.status}</span>
                </div>
              ))
            )}
          </div>
          <div className="bg-white rounded-3xl p-6 border border-brand-900/10 shadow-soft space-y-4">
            <h3 className="font-display text-xl font-semibold text-brand-900 flex items-center gap-2">
              <Ambulance className="w-5 h-5 text-red-600" /> Emergency / Ambulance Log
            </h3>
            {emergencies.length === 0 ? (
              <p className="text-xs text-brand-900/60">No emergency requests submitted.</p>
            ) : (
              emergencies.map((er) => (
                <div key={er.id} className="p-4 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-red-900">{er.trackingCode} · {er.type.replace('_', ' ')}</div>
                    <div className="text-red-800/80">{er.location}</div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white font-bold uppercase text-[10px] text-red-800">{er.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* HEALTH PROFILE */}
      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl p-6 sm:p-8 border border-brand-900/10 shadow-soft space-y-5 max-w-2xl">
          <div>
            <h3 className="font-display text-2xl font-semibold text-brand-900">Health & Contact Profile</h3>
            <p className="text-xs text-brand-900/60 mt-1">
              Pre-fills OPD bookings and emergency requests automatically. Role field is protected by Firestore Rules.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Full Name</label>
              <input
                type="text"
                value={profileForm.displayName || ''}
                onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Phone</label>
              <input
                type="tel"
                value={profileForm.phone || ''}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Blood Group</label>
              <select
                value={profileForm.bloodGroup || ''}
                onChange={(e) => setProfileForm({ ...profileForm, bloodGroup: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              >
                <option value="">Select</option>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Date of Birth</label>
              <input
                type="date"
                value={profileForm.dateOfBirth || ''}
                onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Gender</label>
              <select
                value={profileForm.gender || ''}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Emergency Contact</label>
              <input
                type="tel"
                value={profileForm.emergencyContact || ''}
                onChange={(e) => setProfileForm({ ...profileForm, emergencyContact: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Residential Address</label>
            <input
              type="text"
              value={profileForm.address || ''}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase text-brand-900/60 mb-1">Known Allergies (comma separated)</label>
            <input
              type="text"
              placeholder="e.g. Penicillin, Peanuts"
              value={profileForm.allergiesText || ''}
              onChange={(e) => setProfileForm({ ...profileForm, allergiesText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-3 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Health Profile'}
          </button>
        </form>
      )}

      {/* Printable Digital Token Pass Modal */}
      {printableToken && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-brand-950/65 backdrop-blur-sm">
          <div className="print-area w-full max-w-md bg-white rounded-3xl p-7 shadow-elevated space-y-5">
            <div className="text-center border-b border-dashed border-brand-900/20 pb-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-700">Aurelia Medicity · OPD Token Pass</div>
              <div className="font-display text-4xl font-semibold text-brand-900 mt-1">{printableToken.tokenCode}</div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div><span className="text-brand-900/50">Patient</span><div className="font-bold">{printableToken.patientName}</div></div>
              <div><span className="text-brand-900/50">Queue #</span><div className="font-bold">#{printableToken.queuePosition}</div></div>
              <div><span className="text-brand-900/50">Doctor</span><div className="font-bold">{printableToken.doctorName}</div></div>
              <div><span className="text-brand-900/50">Date / Time</span><div className="font-bold">{printableToken.date} · {printableToken.timeSlot}</div></div>
              <div className="col-span-2"><span className="text-brand-900/50">Department</span><div className="font-bold">{printableToken.departmentName}</div></div>
            </div>
            <div className="no-print flex gap-2.5 pt-2">
              <button onClick={() => window.print()} className="flex-1 py-2.5 rounded-xl bg-brand-900 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
              <button onClick={() => setPrintableToken(null)} className="flex-1 py-2.5 rounded-xl bg-sand text-brand-900 text-xs font-bold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
