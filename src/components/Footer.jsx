import { Phone, Mail, MapPin, ShieldCheck, ArrowUpRight, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HOSPITAL_CONFIG } from '../config/hospitalConfig';

export default function Footer() {
  const { navigate, lang, setShowEmergencyModal, openMailboxCompose } = useApp();

  return (
    <footer className="bg-brand-950 text-brand-100/80 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                </svg>
              </div>
              <div>
                <div className="font-display text-xl text-white font-semibold">
                  {HOSPITAL_CONFIG.name}
                </div>
                <div className="text-[10px] tracking-[0.16em] uppercase text-brand-300 font-semibold">
                  Since {HOSPITAL_CONFIG.establishedYear}
                </div>
              </div>
            </div>
            <p className="text-sm text-brand-100/70 leading-relaxed">
              {lang === 'hi' ? HOSPITAL_CONFIG.taglineHi : HOSPITAL_CONFIG.tagline} — built for faster
              admissions, digital health records, and compassionate multi-specialty care.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {HOSPITAL_CONFIG.accreditations.map((badge) => (
                <span
                  key={badge}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/8 text-[10px] font-semibold text-brand-200 border border-white/10"
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  {badge}
                </span>
              ))}
            </div>
          </div>

          {/* Patient Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-white mb-4">
              Patient Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: 'Express OPD Booking', action: () => navigate('book') },
                { label: 'Find a Specialist', action: () => navigate('doctors') },
                { label: 'Health Checkup Packages', action: () => navigate('packages') },
                { label: 'Patient Portal & Records', action: () => navigate('portal') },
                { label: 'Unified Hospital Mailbox', action: () => navigate('mailbox') },
                { label: '24×7 Ambulance Dispatch', action: () => setShowEmergencyModal(true) },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={item.action}
                    className="hover:text-white transition text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Centers of Excellence */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-white mb-4">
              Centers of Excellence
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                'Cardiology & Heart Institute',
                'Neurology & Spine Center',
                'Orthopedics & Robotic Joints',
                'Pediatrics & Level-III NICU',
                'Comprehensive Oncology',
                'Women & Maternity Care',
              ].map((dept) => (
                <li key={dept}>
                  <button
                    onClick={() => navigate('doctors')}
                    className="hover:text-white transition text-left"
                  >
                    {dept}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3.5 text-sm">
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-white mb-4">
              Campus & Helpdesk
            </h4>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
              <span>{lang === 'hi' ? HOSPITAL_CONFIG.addressHi : HOSPITAL_CONFIG.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-red-400 shrink-0" />
              <a href={`tel:${HOSPITAL_CONFIG.emergencyPhone}`} className="font-semibold text-white hover:underline">
                {HOSPITAL_CONFIG.emergencyPhone} (24×7 ER)
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-brand-400 shrink-0" />
              <span>{lang === 'hi' ? HOSPITAL_CONFIG.timingsHi : HOSPITAL_CONFIG.timings}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-400 shrink-0" />
              <button
                onClick={() =>
                  openMailboxCompose({
                    toEmail: HOSPITAL_CONFIG.email,
                    toName: 'Patient Helpdesk',
                    department: 'helpdesk',
                    subject: 'General Hospital Inquiry',
                  })
                }
                className="hover:text-white underline underline-offset-4"
              >
                {HOSPITAL_CONFIG.email}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-brand-200/60">
          <div>
            © {new Date().getFullYear()} {HOSPITAL_CONFIG.name}. Shared Firebase Firestore Schema v1.0.
          </div>
          <div className="flex items-center gap-4">
            <a
              href={HOSPITAL_CONFIG.adminPortalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/8 hover:bg-white/15 text-brand-100 font-semibold transition border border-white/10"
            >
              Staff / Admin Portal
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
