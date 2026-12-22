import { useState, useMemo } from 'react';
import {
  Search,
  Star,
  Video,
  CalendarCheck,
  Mail,
  X,
  Clock,
  Languages,
  Award,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DoctorsPage({ departments, doctors }) {
  const { openBooking, openMailboxCompose } = useApp();
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [onlyToday, setOnlyToday] = useState(false);
  const [onlyVideo, setOnlyVideo] = useState(false);
  const [activeDoctor, setActiveDoctor] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((d) => {
      if (selectedDept !== 'all' && d.departmentId !== selectedDept) return false;
      if (onlyToday && !d.availableToday) return false;
      if (onlyVideo && !(d.modes || []).includes('video')) return false;
      if (q) {
        return (
          d.name.toLowerCase().includes(q) ||
          d.departmentName.toLowerCase().includes(q) ||
          d.specialization.toLowerCase().includes(q) ||
          (d.languages || []).some((l) => l.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [doctors, search, selectedDept, onlyToday, onlyVideo]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
            Medical Faculty & Specialists
          </span>
          <h1 className="font-display text-4xl font-semibold text-brand-900 mt-1">
            Find the right doctor in seconds
          </h1>
          <p className="text-sm text-brand-900/65 mt-2">
            Filter by specialty, today’s availability, language, or video consultation.
          </p>
        </div>
        <div className="text-xs font-semibold text-brand-800 bg-brand-50 px-3.5 py-2 rounded-full border border-brand-200 self-start">
          Showing {filtered.length} of {doctors.length} specialists
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-brand-900/10 shadow-soft space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4.5 h-4.5 text-brand-600 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Search doctor name, specialty, condition or language..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-brand-900/15 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyToday((s) => !s)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                onlyToday
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-sand text-brand-900/80 border-transparent hover:bg-brand-100'
              }`}
            >
              Available Today
            </button>
            <button
              onClick={() => setOnlyVideo((s) => !s)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition inline-flex items-center gap-1.5 ${
                onlyVideo
                  ? 'bg-cyan-800 text-white border-cyan-800'
                  : 'bg-sand text-brand-900/80 border-transparent hover:bg-brand-100'
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Video Consult
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedDept('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedDept === 'all'
                ? 'bg-brand-900 text-white'
                : 'bg-sand text-brand-900/70 hover:bg-brand-100'
            }`}
          >
            All Specialties
          </button>
          {departments.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedDept === dept.id
                  ? 'bg-brand-800 text-white'
                  : 'bg-sand text-brand-900/70 hover:bg-brand-100'
              }`}
            >
              {dept.name.split(' & ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Doctor Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-brand-900/10">
          <p className="text-brand-900/70 font-medium">No doctors match those filters.</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedDept('all');
              setOnlyToday(false);
              setOnlyVideo(false);
            }}
            className="mt-4 px-5 py-2 rounded-full bg-brand-800 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc) => (
            <div key={doc.id} className="card-premium rounded-3xl p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start gap-4">
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${doc.avatarColor} text-white font-display font-semibold text-xl flex items-center justify-center shrink-0 shadow-soft`}
                  >
                    {doc.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {doc.rating} <span className="text-brand-900/45 font-normal">({doc.reviewCount})</span>
                      </span>
                      {doc.availableToday ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          Available Today
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                          Next: Tomorrow
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base text-brand-900 mt-1">{doc.name}</h3>
                    <div className="text-xs font-semibold text-brand-700">{doc.departmentName}</div>
                    <div className="text-[11px] text-brand-900/60 mt-0.5">{doc.qualifications}</div>
                  </div>
                </div>

                <p className="text-xs text-brand-900/70 leading-relaxed mt-4 line-clamp-2">{doc.bio}</p>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-brand-900/70">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand font-medium">
                    <Award className="w-3 h-3 text-brand-700" /> {doc.experienceYears} yrs
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand font-medium">
                    <Languages className="w-3 h-3 text-brand-700" /> {(doc.languages || []).slice(0, 2).join(', ')}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand font-medium">
                    <Clock className="w-3 h-3 text-brand-700" /> Next: {doc.nextSlot}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-brand-900/8 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] text-brand-900/50 font-medium">OPD / Video</div>
                  <div className="text-sm font-bold text-brand-900">
                    ₹{doc.consultationFee}{' '}
                    <span className="text-xs font-medium text-brand-900/50">/ ₹{doc.videoFee}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveDoctor(doc)}
                    className="px-3 py-2 rounded-full bg-sand hover:bg-brand-100 text-brand-900 text-xs font-semibold transition"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => openBooking({ departmentId: doc.departmentId, doctorId: doc.id })}
                    className="px-4 py-2 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-semibold transition"
                  >
                    Book
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Doctor Profile Drawer / Modal */}
      {activeDoctor && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-elevated overflow-hidden animate-fade-up">
            <div className={`bg-gradient-to-br ${activeDoctor.avatarColor} text-white p-6 relative`}>
              <button
                onClick={() => setActiveDoctor(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/15 hover:bg-white/25"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur text-2xl font-display font-semibold flex items-center justify-center">
                  {activeDoctor.initials}
                </div>
                <div>
                  <h2 className="font-display text-2xl font-semibold">{activeDoctor.name}</h2>
                  <p className="text-xs text-white/85">{activeDoctor.title}</p>
                  <p className="text-[11px] text-white/75 mt-1">{activeDoctor.qualifications}</p>
                </div>
              </div>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-1">About</h4>
                <p className="text-sm text-brand-900/75 leading-relaxed">{activeDoctor.bio}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-sand rounded-2xl p-3">
                  <div className="font-display text-xl font-semibold text-brand-900">{activeDoctor.experienceYears}+</div>
                  <div className="text-[11px] text-brand-900/60">Years Exp.</div>
                </div>
                <div className="bg-sand rounded-2xl p-3">
                  <div className="font-display text-xl font-semibold text-brand-900">{activeDoctor.rating} ★</div>
                  <div className="text-[11px] text-brand-900/60">{activeDoctor.reviewCount} Reviews</div>
                </div>
                <div className="bg-sand rounded-2xl p-3">
                  <div className="font-display text-xl font-semibold text-brand-900">₹{activeDoctor.consultationFee}</div>
                  <div className="text-[11px] text-brand-900/60">OPD Consult</div>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-brand-700 mb-2">Typical OPD Slots</h4>
                <div className="flex flex-wrap gap-2">
                  {(activeDoctor.slots || []).map((slot) => (
                    <span
                      key={slot}
                      className="px-3 py-1.5 rounded-xl bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-900"
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => {
                    const doc = activeDoctor;
                    setActiveDoctor(null);
                    openBooking({ departmentId: doc.departmentId, doctorId: doc.id });
                  }}
                  className="flex-1 py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  <CalendarCheck className="w-4 h-4" /> Book Appointment
                </button>
                <button
                  onClick={() => {
                    const doc = activeDoctor;
                    setActiveDoctor(null);
                    openMailboxCompose({
                      toEmail: doc.email,
                      toName: doc.name,
                      department: doc.departmentId,
                      subject: `Consultation Query for ${doc.name}`,
                    });
                  }}
                  className="px-5 py-3 rounded-xl bg-sand hover:bg-brand-100 text-brand-900 text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" /> Mail Desk
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
