import { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Calendar,
  Clock,
  Video,
  Building2,
  Printer,
  Mail,
  ArrowLeft,
  ArrowRight,
  Lock,
  Sparkles,
} from 'lucide-react';
import DepartmentIcon from '../components/DepartmentIcon';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { bookAppointment, getBookedSlots } from '../services/dataService';

const tomorrowISO = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

export default function BookingPage({ departments, doctors, onBookingComplete }) {
  const { bookingContext, navigate, setShowAuthModal, notify } = useApp();
  const { user } = useAuth();

  const [step, setStep] = useState(bookingContext?.doctorId ? 2 : bookingContext?.departmentId ? 1 : 0);
  const [departmentId, setDepartmentId] = useState(bookingContext?.departmentId || departments[0]?.id || 'cardiology');
  const [doctorId, setDoctorId] = useState(bookingContext?.doctorId || '');
  const [mode, setMode] = useState('in-person');
  const [date, setDate] = useState(tomorrowISO());
  const [timeSlot, setTimeSlot] = useState('');
  const [bookedSlots, setBookedSlots] = useState([]);
  const [patient, setPatient] = useState({
    patientName: user?.displayName || '',
    patientEmail: user?.email || '',
    patientPhone: user?.phone || '',
    patientAge: '',
    patientGender: 'Male',
    symptoms: '',
  });
  const [busy, setBusy] = useState(false);
  const [confirmedApt, setConfirmedApt] = useState(null);

  useEffect(() => {
    if (user) {
      setPatient((prev) => ({
        ...prev,
        patientName: prev.patientName || user.displayName || '',
        patientEmail: prev.patientEmail || user.email || '',
        patientPhone: prev.patientPhone || user.phone || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (bookingContext?.departmentId) setDepartmentId(bookingContext.departmentId);
    if (bookingContext?.doctorId) setDoctorId(bookingContext.doctorId);
  }, [bookingContext]);

  const deptDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === departmentId),
    [doctors, departmentId]
  );

  const selectedDept = departments.find((d) => d.id === departmentId) || departments[0];
  const selectedDoctor = doctors.find((d) => d.id === doctorId) || deptDoctors[0] || doctors[0];

  useEffect(() => {
    if (selectedDoctor && date) {
      getBookedSlots(selectedDoctor.id, date).then(setBookedSlots).catch(() => setBookedSlots([]));
    }
  }, [selectedDoctor, date]);

  const handleConfirm = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
      notify('Please sign in (or click Instant Demo Login) to generate your OPD token.', 'info');
      return;
    }
    if (!timeSlot) {
      notify('Please select an available time slot.', 'error');
      return;
    }
    setBusy(true);
    try {
      const apt = await bookAppointment(user, {
        ...patient,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        departmentId: selectedDept.id,
        departmentName: selectedDept.name,
        consultationFee: selectedDoctor.consultationFee,
        videoFee: selectedDoctor.videoFee,
        mode,
        date,
        timeSlot,
      });
      setConfirmedApt(apt);
      onBookingComplete?.();
      notify(`Appointment confirmed! Token ${apt.tokenCode} sent to your Mailbox.`);
    } catch (err) {
      notify(err.message || 'Could not complete booking.', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (confirmedApt) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14 space-y-6">
        <div className="print-area bg-white rounded-3xl p-8 border border-brand-200 shadow-elevated space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
              Digital OPD Token Confirmed
            </div>
            <h1 className="font-display text-4xl font-semibold text-brand-900">
              {confirmedApt.tokenCode}
            </h1>
            <p className="text-sm text-brand-900/65">
              Slot locked · Confirmation email delivered to your Hospital Mailbox
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 bg-sand rounded-2xl p-5 text-sm">
            <div>
              <div className="text-[11px] font-semibold uppercase text-brand-900/50">Patient</div>
              <div className="font-bold text-brand-900 mt-0.5">{confirmedApt.patientName}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase text-brand-900/50">Doctor</div>
              <div className="font-bold text-brand-900 mt-0.5">{confirmedApt.doctorName}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase text-brand-900/50">Department</div>
              <div className="font-semibold text-brand-900 mt-0.5">{confirmedApt.departmentName}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase text-brand-900/50">Date & Slot</div>
              <div className="font-bold text-brand-900 mt-0.5">
                {confirmedApt.date} · {confirmedApt.timeSlot}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase text-brand-900/50">Visit Mode</div>
              <div className="font-semibold text-brand-900 mt-0.5 capitalize">{confirmedApt.mode}</div>
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase text-brand-900/50">Queue / Fee</div>
              <div className="font-bold text-brand-900 mt-0.5">
                #{confirmedApt.queuePosition} · ₹{confirmedApt.consultationFee}
              </div>
            </div>
          </div>

          {confirmedApt.videoLink && (
            <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-cyan-900">Video Consultation Room Ready</div>
                <div className="text-[11px] text-cyan-800 break-all">{confirmedApt.videoLink}</div>
              </div>
              <a
                href={confirmedApt.videoLink}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-full bg-cyan-800 text-white text-xs font-bold shrink-0"
              >
                Open Room
              </a>
            </div>
          )}

          <div className="no-print flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="flex-1 py-3 rounded-xl bg-brand-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" /> Print Token Slip
            </button>
            <button
              onClick={() => navigate('mailbox')}
              className="flex-1 py-3 rounded-xl bg-brand-100 text-brand-900 text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" /> View Email
            </button>
            <button
              onClick={() => navigate('portal')}
              className="w-full py-2.5 rounded-xl border border-brand-900/15 text-brand-900 text-xs font-semibold hover:bg-sand"
            >
              Go to Patient Portal
            </button>
          </div>
        </div>
      </div>
    );
  }

  const steps = ['Department', 'Doctor', 'Date & Slot', 'Patient Details'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700 inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Express OPD Booking
        </span>
        <h1 className="font-display text-4xl font-semibold text-brand-900 mt-1">
          Reserve your consultation & skip the queue
        </h1>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((label, idx) => (
          <button
            key={label}
            onClick={() => idx <= step && setStep(idx)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition ${
              step === idx
                ? 'bg-brand-800 text-white shadow-soft'
                : idx < step
                  ? 'bg-brand-100 text-brand-800'
                  : 'bg-sand text-brand-900/45'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[10px]">
              {idx < step ? '✓' : idx + 1}
            </span>
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-brand-900/10 shadow-soft">
          {/* STEP 0: DEPARTMENT */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-semibold text-brand-900">Select Department</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {departments.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => {
                      setDepartmentId(d.id);
                      const firstDoc = doctors.find((doc) => doc.departmentId === d.id);
                      setDoctorId(firstDoc?.id || '');
                      setStep(1);
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-start gap-3 transition ${
                      departmentId === d.id
                        ? 'bg-brand-50 border-brand-600 shadow-sm'
                        : 'bg-white border-brand-900/10 hover:bg-sand/60'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center shrink-0">
                      <DepartmentIcon name={d.icon} className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-brand-900">{d.name}</div>
                      <div className="text-[11px] text-brand-900/60 mt-0.5">{d.doctorCount} doctors · {d.floor}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 1: DOCTOR */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-brand-900">Choose Specialist</h2>
                <button onClick={() => setStep(0)} className="text-xs font-semibold text-brand-700 inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Department
                </button>
              </div>
              <div className="space-y-3">
                {(deptDoctors.length ? deptDoctors : doctors).map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setDoctorId(doc.id);
                      setDepartmentId(doc.departmentId);
                      setStep(2);
                    }}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition ${
                      selectedDoctor?.id === doc.id
                        ? 'bg-brand-50 border-brand-600'
                        : 'bg-white border-brand-900/10 hover:bg-sand/60'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${doc.avatarColor} text-white font-display font-semibold flex items-center justify-center shrink-0`}>
                        {doc.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-brand-900 truncate">{doc.name}</div>
                        <div className="text-xs text-brand-700 truncate">{doc.specialization}</div>
                        <div className="text-[11px] text-brand-900/55">{doc.experienceYears} yrs exp · {doc.qualifications}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-brand-900">₹{doc.consultationFee}</div>
                      <div className="text-[10px] text-cyan-800 font-semibold">Video ₹{doc.videoFee}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: MODE, DATE & LIVE SLOT */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-brand-900">Pick Mode & Live Slot</h2>
                <button onClick={() => setStep(1)} className="text-xs font-semibold text-brand-700 inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Doctor
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMode('in-person')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    mode === 'in-person' ? 'bg-brand-800 text-white border-brand-800' : 'bg-sand text-brand-900 border-transparent'
                  }`}
                >
                  <Building2 className="w-5 h-5 mb-2" />
                  <div className="font-bold text-sm">In-Person OPD</div>
                  <div className="text-[11px] opacity-80">₹{selectedDoctor.consultationFee} · {selectedDept.floor}</div>
                </button>
                <button
                  onClick={() => setMode('video')}
                  className={`p-4 rounded-2xl border text-left transition ${
                    mode === 'video' ? 'bg-cyan-800 text-white border-cyan-800' : 'bg-sand text-brand-900 border-transparent'
                  }`}
                >
                  <Video className="w-5 h-5 mb-2" />
                  <div className="font-bold text-sm">Video Consultation</div>
                  <div className="text-[11px] opacity-80">₹{selectedDoctor.videoFee} · Instant HD link</div>
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-brand-900/60 mb-2">
                  <Calendar className="w-3.5 h-3.5 inline mr-1" /> Select Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setTimeSlot('');
                  }}
                  className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-900/60">
                    <Clock className="w-3.5 h-3.5 inline mr-1" /> Available Slots
                  </label>
                  <span className="text-[11px] text-brand-900/55 inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Double-booking protected
                  </span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {(selectedDoctor.slots || []).map((slot) => {
                    const taken = bookedSlots.includes(slot);
                    const picked = timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        disabled={taken}
                        onClick={() => setTimeSlot(slot)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition ${
                          taken
                            ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                            : picked
                              ? 'bg-brand-800 text-white border-brand-800 shadow-sm'
                              : 'bg-white text-brand-900 border-brand-900/15 hover:border-brand-600'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                disabled={!timeSlot}
                onClick={() => setStep(3)}
                className="w-full py-3.5 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold disabled:opacity-50 inline-flex items-center justify-center gap-2"
              >
                Continue to Patient Details <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STEP 3: PATIENT DETAILS */}
          {step === 3 && (
            <form onSubmit={handleConfirm} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-semibold text-brand-900">Patient Details</h2>
                <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-brand-700 inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Change Slot
                </button>
              </div>

              {!user && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-center justify-between gap-3">
                  <div className="text-xs text-amber-900">
                    <strong>Sign in required</strong> to link your OPD token, lab records & mailbox.
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(true)}
                    className="px-3.5 py-2 rounded-full bg-amber-600 text-white text-xs font-bold shrink-0"
                  >
                    Sign In
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  required
                  type="text"
                  placeholder="Patient Full Name"
                  value={patient.patientName}
                  onChange={(e) => setPatient({ ...patient, patientName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder="Mobile Number"
                  value={patient.patientPhone}
                  onChange={(e) => setPatient({ ...patient, patientPhone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Email (for Token & Mailbox)"
                  value={patient.patientEmail}
                  onChange={(e) => setPatient({ ...patient, patientEmail: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    required
                    type="number"
                    min="0"
                    max="120"
                    placeholder="Age"
                    value={patient.patientAge}
                    onChange={(e) => setPatient({ ...patient, patientAge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                  />
                  <select
                    value={patient.patientGender}
                    onChange={(e) => setPatient({ ...patient, patientGender: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-brand-900/15 text-sm"
                  >
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <textarea
                rows={3}
                placeholder="Reason for visit / key symptoms (helps doctor prepare & save consultation time)..."
                value={patient.symptoms}
                onChange={(e) => setPatient({ ...patient, symptoms: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-brand-900/15 text-sm resize-none"
              />

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-bold shadow-glow transition disabled:opacity-60"
              >
                {busy ? 'Generating Digital Token...' : 'Confirm & Generate OPD Token'}
              </button>
            </form>
          )}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4 bg-brand-900 text-white rounded-3xl p-6 shadow-elevated space-y-4 sticky top-32">
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300">
            Booking Summary
          </div>
          <div className="space-y-3 text-sm">
            <div>
              <div className="text-[11px] text-brand-200">Department</div>
              <div className="font-semibold">{selectedDept?.name}</div>
            </div>
            <div>
              <div className="text-[11px] text-brand-200">Specialist</div>
              <div className="font-semibold">{selectedDoctor?.name}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] text-brand-200">Date</div>
                <div className="font-semibold">{date || '—'}</div>
              </div>
              <div>
                <div className="text-[11px] text-brand-200">Slot</div>
                <div className="font-semibold">{timeSlot || 'Not picked'}</div>
              </div>
            </div>
            <div>
              <div className="text-[11px] text-brand-200">Consultation Mode</div>
              <div className="font-semibold capitalize">{mode}</div>
            </div>
          </div>
          <div className="pt-4 border-t border-white/15 flex items-center justify-between">
            <span className="text-xs text-brand-200">Estimated Fee</span>
            <span className="font-display text-2xl font-semibold">
              ₹{mode === 'video' ? selectedDoctor?.videoFee : selectedDoctor?.consultationFee}
            </span>
          </div>
          <p className="text-[11px] text-brand-200/80 leading-relaxed">
            Pay at hospital desk or via Patient Portal Billing. Auto-confirmation hits your Mailbox immediately.
          </p>
        </div>
      </div>
    </div>
  );
}
