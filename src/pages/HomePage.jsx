import { useState, useMemo } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Search,
  FileText,
  Mail,
  Ambulance,
  Clock,
  BedDouble,
  Activity,
  ShieldCheck,
  Star,
  Video,
  Sparkles,
  CheckCircle2,
  Stethoscope,
  MessageSquarePlus,
  X,
} from 'lucide-react';
import DepartmentIcon from '../components/DepartmentIcon';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { submitReview } from '../services/dataService';

export default function HomePage({ stats, departments, doctors, packages, reviews, onRefreshReviews }) {
  const { lang, t, navigate, openBooking, setShowEmergencyModal, setShowAuthModal, openMailboxCompose, notify } = useApp();
  const { user } = useAuth();
  const [symptomQuery, setSymptomQuery] = useState('');
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    departmentId: departments[0]?.id || 'cardiology',
    doctorName: '',
    rating: 5,
    title: '',
    comment: '',
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  const symptomMatches = useMemo(() => {
    const q = symptomQuery.trim().toLowerCase();
    if (!q) return [];
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.nameHi && d.nameHi.toLowerCase().includes(q)) ||
        (d.shortDescription || '').toLowerCase().includes(q) ||
        (d.keywords || []).some((kw) => kw.toLowerCase().includes(q) || q.includes(kw.toLowerCase()))
    );
  }, [symptomQuery, departments]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowReviewModal(false);
      setShowAuthModal(true);
      return;
    }
    setSubmittingReview(true);
    try {
      const dept = departments.find((d) => d.id === reviewForm.departmentId);
      await submitReview(user, {
        ...reviewForm,
        departmentName: dept?.name || 'General Care',
      });
      notify('Thank you! Your review has been submitted for Admin approval.');
      setShowReviewModal(false);
      setReviewForm({ departmentId: departments[0]?.id || 'cardiology', doctorName: '', rating: 5, title: '', comment: '' });
      onRefreshReviews?.();
    } catch (err) {
      notify(err.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-editorial-grid border-b border-brand-900/8">
        <div className="pointer-events-none absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full bg-brand-200/45 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-1/4 w-[380px] h-[380px] rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brand-200 shadow-sm text-xs font-semibold text-brand-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {t.hero.badge}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold leading-[1.06] tracking-tight text-brand-900">
                {t.hero.titleStart}{' '}
                <span className="text-brand-700 italic font-medium">{t.hero.titleEmphasis}</span>
              </h1>

              <p className="text-base sm:text-lg text-brand-900/70 max-w-xl leading-relaxed">
                {t.hero.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => openBooking(null)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold shadow-glow transition"
                >
                  <CalendarCheck className="w-4 h-4" />
                  {t.hero.primaryCta}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#symptom-finder"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-brand-50 text-brand-900 border border-brand-900/15 text-sm font-semibold transition shadow-sm"
                >
                  <Sparkles className="w-4 h-4 text-brand-600" />
                  {t.hero.secondaryCta}
                </a>
                <button
                  onClick={() => setShowEmergencyModal(true)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-sm font-bold transition"
                >
                  <Ambulance className="w-4 h-4" />
                  {t.hero.emergencyCta}
                </button>
              </div>

              <div className="flex items-center gap-4 pt-4 text-xs text-brand-900/65 font-medium">
                <div className="flex -space-x-2">
                  {['VR', 'AD', 'RM', 'MK'].map((init, i) => (
                    <span
                      key={init}
                      className={`w-8 h-8 rounded-full border-2 border-white text-[10px] font-bold text-white flex items-center justify-center ${
                        ['bg-brand-800', 'bg-slate-800', 'bg-emerald-800', 'bg-cyan-800'][i]
                      }`}
                    >
                      {init}
                    </span>
                  ))}
                </div>
                <span>{t.hero.trustLabel}</span>
              </div>
            </div>

            {/* Right Live Operations Card */}
            <div className="lg:col-span-5">
              <div className="relative bg-brand-900 text-white rounded-[32px] p-6 sm:p-8 shadow-elevated border border-brand-700/50 animate-float-slow">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Hospital Pulse
                    </div>
                    <h3 className="font-display text-xl font-semibold mt-1">
                      Synced with Admin Command
                    </h3>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-emerald-300" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
                    <div className="flex items-center gap-1.5 text-[11px] text-brand-200 font-medium">
                      <Clock className="w-3.5 h-3.5 text-amber-300" /> ER Wait Time
                    </div>
                    <div className="font-display text-3xl font-semibold mt-1.5 text-white">
                      {stats?.erWaitMinutes ?? 9} <span className="text-sm font-sans text-brand-200">min</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
                    <div className="flex items-center gap-1.5 text-[11px] text-brand-200 font-medium">
                      <BedDouble className="w-3.5 h-3.5 text-emerald-300" /> Beds Available
                    </div>
                    <div className="font-display text-3xl font-semibold mt-1.5 text-white">
                      {stats?.availableBeds ?? 64}{' '}
                      <span className="text-sm font-sans text-brand-200">/ {stats?.totalBeds ?? 520}</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
                    <div className="flex items-center gap-1.5 text-[11px] text-brand-200 font-medium">
                      <Stethoscope className="w-3.5 h-3.5 text-cyan-300" /> Doctors On Duty
                    </div>
                    <div className="font-display text-3xl font-semibold mt-1.5 text-white">
                      {stats?.doctorsOnDuty ?? 48}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/8 border border-white/10 p-4">
                    <div className="flex items-center gap-1.5 text-[11px] text-brand-200 font-medium">
                      <Ambulance className="w-3.5 h-3.5 text-red-300" /> ALS Ambulances
                    </div>
                    <div className="font-display text-3xl font-semibold mt-1.5 text-white">
                      {stats?.ambulancesReady ?? 7}{' '}
                      <span className="text-sm font-sans text-emerald-300">ready</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-brand-100">
                  <span>
                    ICU Open: <strong className="text-white">{stats?.availableIcuBeds ?? 12} beds</strong> · Blood Bank:{' '}
                    <strong className="text-emerald-300">{stats?.bloodBankStatus ?? 'Normal'}</strong>
                  </span>
                  <button
                    onClick={() => openBooking(null)}
                    className="text-amber-300 font-semibold hover:underline inline-flex items-center gap-1"
                  >
                    Book <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 5-Tile Time-Saver Quick Bar */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[
              {
                icon: CalendarCheck,
                title: t.quickBar.bookTitle,
                desc: t.quickBar.bookDesc,
                tone: 'bg-brand-800 text-white',
                onClick: () => openBooking(null),
              },
              {
                icon: Search,
                title: t.quickBar.docTitle,
                desc: t.quickBar.docDesc,
                tone: 'bg-white text-brand-900',
                onClick: () => navigate('doctors'),
              },
              {
                icon: FileText,
                title: t.quickBar.labTitle,
                desc: t.quickBar.labDesc,
                tone: 'bg-white text-brand-900',
                onClick: () => navigate('portal'),
              },
              {
                icon: Mail,
                title: t.quickBar.mailTitle,
                desc: t.quickBar.mailDesc,
                tone: 'bg-white text-brand-900',
                onClick: () => navigate('mailbox'),
              },
              {
                icon: Ambulance,
                title: t.quickBar.erTitle,
                desc: t.quickBar.erDesc,
                tone: 'bg-red-50 text-red-800 border-red-200',
                onClick: () => setShowEmergencyModal(true),
              },
            ].map((tile) => (
              <button
                key={tile.title}
                onClick={tile.onClick}
                className={`group rounded-2xl p-4 text-left border border-brand-900/10 shadow-soft hover:-translate-y-1 transition ${tile.tone}`}
              >
                <tile.icon className="w-5 h-5 mb-2.5 opacity-90" />
                <div className="text-sm font-bold leading-snug">{tile.title}</div>
                <div className="text-[11px] opacity-75 mt-0.5">{tile.desc}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SMART SYMPTOM → DEPARTMENT FINDER */}
      <section id="symptom-finder" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-brand-50 via-white to-sand rounded-[32px] p-6 sm:p-10 border border-brand-200/70 shadow-soft">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                <Sparkles className="w-3.5 h-3.5" />
                Smart Triage · Saves Front-Desk Calls
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-900 mt-1">
                Not sure which specialist to see?
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {['chest pain', 'migraine', 'knee', 'child fever', 'diabetes', 'stomach'].map((chip) => (
                <button
                  key={chip}
                  onClick={() => setSymptomQuery(chip)}
                  className="px-3 py-1.5 rounded-full bg-white hover:bg-brand-800 hover:text-white border border-brand-200 text-xs font-medium text-brand-800 transition capitalize"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="w-5 h-5 text-brand-600 absolute left-4 top-4" />
            <input
              type="text"
              value={symptomQuery}
              onChange={(e) => setSymptomQuery(e.target.value)}
              placeholder="Type a symptom in English or Hinglish (e.g., chest pain, headache, knee, bukhar, pet dard)..."
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-brand-900/15 text-sm sm:text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-600"
            />
          </div>

          {symptomQuery.trim() && (
            <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-up">
              {symptomMatches.length > 0 ? (
                symptomMatches.map((dept) => (
                  <div key={dept.id} className="bg-white rounded-2xl p-5 border border-brand-200 shadow-sm flex flex-col justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-800 flex items-center justify-center shrink-0">
                        <DepartmentIcon name={dept.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-bold text-brand-900 text-sm">{dept.name}</div>
                        <p className="text-xs text-brand-900/65 mt-1">{dept.shortDescription}</p>
                        <div className="text-[11px] font-semibold text-brand-700 mt-1.5">
                          {dept.wing}, {dept.floor} · {dept.doctorCount} Doctors
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => openBooking({ departmentId: dept.id })}
                        className="flex-1 py-2 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-xs font-semibold transition"
                      >
                        Book OPD
                      </button>
                      <button
                        onClick={() =>
                          openMailboxCompose({
                            toEmail: dept.email,
                            toName: dept.name,
                            department: dept.id,
                            subject: `Symptom Inquiry — ${symptomQuery}`,
                          })
                        }
                        className="px-3 py-2 rounded-xl bg-sand hover:bg-brand-100 text-brand-900 text-xs font-semibold transition"
                      >
                        Mail Desk
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full bg-white rounded-2xl p-5 border border-brand-900/10 text-sm text-brand-900/70">
                  No exact department match for &ldquo;{symptomQuery}&rdquo;. We recommend starting with{' '}
                  <button
                    onClick={() => openBooking({ departmentId: 'internal' })}
                    className="font-bold text-brand-800 underline"
                  >
                    Internal Medicine & Diabetology
                  </button>{' '}
                  or mailing our Helpdesk.
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CENTERS OF EXCELLENCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              Centers of Excellence
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-900 mt-1">
              Specialized care under one roof
            </h2>
          </div>
          <button
            onClick={() => navigate('doctors')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-600"
          >
            View all specialists <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {departments.map((dept) => (
            <div key={dept.id} className="card-premium rounded-3xl p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-800 flex items-center justify-center border border-brand-100">
                    <DepartmentIcon name={dept.icon} className="w-6 h-6" />
                  </div>
                  {dept.isEmergency && (
                    <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-bold border border-red-200">
                      24×7 ER
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-brand-900 mt-4 leading-snug">
                  {lang === 'hi' ? dept.nameHi || dept.name : dept.name}
                </h3>
                <p className="text-xs text-brand-900/65 mt-2 leading-relaxed">
                  {dept.shortDescription}
                </p>
              </div>
              <div className="pt-4 border-t border-brand-900/8 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-brand-700">
                  {dept.doctorCount} Doctors · {dept.floor}
                </span>
                <button
                  onClick={() => openBooking({ departmentId: dept.id })}
                  className="text-xs font-bold text-brand-900 hover:text-brand-600 inline-flex items-center gap-1"
                >
                  Book <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED DOCTORS */}
      <section className="bg-sand/70 border-y border-brand-900/8 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
                Clinical Leadership
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-900 mt-1">
                Senior specialists, zero guesswork
              </h2>
            </div>
            <button
              onClick={() => navigate('doctors')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-600"
            >
              Browse full directory ({doctors.length}) <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {doctors.slice(0, 4).map((doc) => (
              <div key={doc.id} className="card-premium rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${doc.avatarColor} text-white font-display font-semibold text-lg flex items-center justify-center shrink-0 shadow-soft`}
                    >
                      {doc.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {doc.rating}
                        <span className="text-brand-900/45 font-medium">({doc.reviewCount})</span>
                      </div>
                      <h3 className="font-bold text-sm text-brand-900 truncate mt-0.5">{doc.name}</h3>
                      <div className="text-[11px] font-medium text-brand-700 truncate">{doc.departmentName}</div>
                    </div>
                  </div>
                  <p className="text-[11px] text-brand-900/65 mt-3.5">{doc.qualifications}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-brand-50 text-brand-800 text-[10px] font-semibold">
                      {doc.experienceYears} yrs exp
                    </span>
                    {doc.availableToday && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                        Today · {doc.nextSlot}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-800 text-[10px] font-semibold">
                      <Video className="w-2.5 h-2.5" /> Video
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-brand-900/8 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] text-brand-900/50">OPD Fee</div>
                    <div className="text-sm font-bold text-brand-900">₹{doc.consultationFee}</div>
                  </div>
                  <button
                    onClick={() => openBooking({ departmentId: doc.departmentId, doctorId: doc.id })}
                    className="px-4 py-2 rounded-full bg-brand-800 hover:bg-brand-900 text-white text-xs font-semibold transition"
                  >
                    Book Slot
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PREVENTIVE PACKAGES HIGHLIGHT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              Preventive Diagnostics
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-900 mt-1">
              Same-day executive health checks
            </h2>
          </div>
          <button
            onClick={() => navigate('packages')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-800 hover:text-brand-600"
          >
            Compare all {packages.length} packages <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.slice(0, 3).map((pkg) => (
            <div
              key={pkg.id}
              className={`rounded-3xl p-6 border flex flex-col justify-between gap-6 ${
                pkg.popular
                  ? 'bg-brand-900 text-white border-brand-800 shadow-elevated'
                  : 'card-premium text-brand-900'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      pkg.popular ? 'bg-amber-400 text-brand-950' : 'bg-brand-100 text-brand-800'
                    }`}
                  >
                    {pkg.popular ? 'Most Popular' : pkg.category}
                  </span>
                  <span className={`text-xs font-medium ${pkg.popular ? 'text-brand-200' : 'text-brand-900/55'}`}>
                    {pkg.testsCount} tests · {pkg.durationHours}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-semibold mt-4">
                  {lang === 'hi' ? pkg.nameHi || pkg.name : pkg.name}
                </h3>
                <p className={`text-xs mt-2 leading-relaxed ${pkg.popular ? 'text-brand-100/80' : 'text-brand-900/65'}`}>
                  {pkg.description}
                </p>
                <ul className="mt-5 space-y-2">
                  {pkg.highlights.slice(0, 4).map((h) => (
                    <li key={h} className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${pkg.popular ? 'text-emerald-300' : 'text-brand-600'}`} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={`pt-4 border-t flex items-center justify-between ${pkg.popular ? 'border-white/15' : 'border-brand-900/10'}`}>
                <div>
                  <span className={`text-xs line-through mr-1.5 ${pkg.popular ? 'text-brand-300' : 'text-brand-900/40'}`}>
                    ₹{pkg.originalPrice}
                  </span>
                  <span className="font-display text-2xl font-semibold">₹{pkg.price}</span>
                </div>
                <button
                  onClick={() => navigate('packages')}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                    pkg.popular
                      ? 'bg-white text-brand-900 hover:bg-brand-100'
                      : 'bg-brand-800 text-white hover:bg-brand-900'
                  }`}
                >
                  Reserve
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PATIENT STORIES & REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-700">
              Verified Patient Voices
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-brand-900 mt-1">
              Care remembered long after discharge
            </h2>
          </div>
          <button
            onClick={() => setShowReviewModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-brand-900/15 bg-white hover:bg-brand-50 text-xs font-bold text-brand-900 transition"
          >
            <MessageSquarePlus className="w-4 h-4 text-brand-700" />
            Share Your Experience
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.slice(0, 3).map((rev) => (
            <div key={rev.id} className="card-premium rounded-3xl p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: rev.rating || 5 }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <h3 className="font-bold text-brand-900 text-sm mt-3">{rev.title}</h3>
                <p className="text-xs text-brand-900/70 leading-relaxed mt-2">&ldquo;{rev.comment}&rdquo;</p>
              </div>
              <div className="pt-3 border-t border-brand-900/8">
                <div className="text-xs font-bold text-brand-900">{rev.authorName}</div>
                <div className="text-[11px] text-brand-700">
                  {rev.departmentName} {rev.doctorName ? `· ${rev.doctorName}` : ''}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BUILT-IN MAILBOX PROMO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-r from-brand-900 via-brand-800 to-teal-700 text-white p-8 sm:p-12 shadow-elevated">
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold text-emerald-200">
                <Mail className="w-3.5 h-3.5" />
                Included for Every Logged-In User
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold">
                Your direct Hospital Mailbox & Mail Sender.
              </h2>
              <p className="text-sm text-brand-100/85 leading-relaxed">
                Receive digital OPD tokens, verified lab alerts, TPA pre-authorization updates, and send direct
                emails to any hospital department or doctor — synced in real time with the Admin Portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                onClick={() => navigate('mailbox')}
                className="px-6 py-3.5 rounded-full bg-white text-brand-900 hover:bg-brand-50 text-sm font-bold shadow-soft transition inline-flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Open Mailbox
              </button>
              <button
                onClick={() => openBooking(null)}
                className="px-6 py-3.5 rounded-full bg-white/12 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold transition"
              >
                Book OPD Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-elevated p-6 relative animate-fade-up">
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-sand"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-2xl font-semibold text-brand-900">Share Patient Review</h3>
            <p className="text-xs text-brand-900/60 mt-1">
              Reviews are sent to the Admin Portal for moderation before appearing publicly.
            </p>
            <form onSubmit={handleReviewSubmit} className="space-y-3.5 mt-4">
              <select
                value={reviewForm.departmentId}
                onChange={(e) => setReviewForm({ ...reviewForm, departmentId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Doctor Name (optional)"
                value={reviewForm.doctorName}
                onChange={(e) => setReviewForm({ ...reviewForm, doctorName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-brand-900/70">Rating:</span>
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setReviewForm({ ...reviewForm, rating: num })}
                    className="p-1"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        num <= reviewForm.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <input
                required
                type="text"
                placeholder="Short headline"
                value={reviewForm.title}
                onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm"
              />
              <textarea
                required
                rows={3}
                placeholder="How was your visit?"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-900/15 text-sm resize-none"
              />
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 rounded-xl bg-brand-800 hover:bg-brand-900 text-white text-sm font-semibold"
              >
                {submittingReview ? 'Submitting...' : 'Submit for Approval'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
