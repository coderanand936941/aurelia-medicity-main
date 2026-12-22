// Central hospital branding & contact configuration.
// Customize this single file to rebrand the entire Main Website.
export const HOSPITAL_CONFIG = {
  name: 'Aurelia Medicity',
  tagline: 'Super-Specialty Hospital & Research Center',
  taglineHi: 'सुपर-स्पेशलिटी अस्पताल एवं अनुसंधान केंद्र',
  shortName: 'Aurelia',
  accreditations: ['NABH Accredited', 'JCI Certified', 'ISO 9001:2015', 'NABL Labs'],
  establishedYear: 2004,
  emergencyPhone: '+91 1800-108-2424',
  emergencyShort: '108',
  receptionPhone: '+91 11-4820-9000',
  whatsapp: '+91 98100-48209',
  email: 'care@aureliamedicity.com',
  adminEmail: 'admin@aureliamedicity.com',
  address: 'Plot 14, Wellness Boulevard, Sector 62, Gurugram, Haryana 122018',
  addressHi: 'प्लॉट 14, वेलनेस बुलेवार्ड, सेक्टर 62, गुरुग्राम, हरियाणा 122018',
  timings: 'OPD: Mon–Sat, 8:00 AM – 8:00 PM · Emergency & Trauma: 24×7',
  timingsHi: 'ओपीडी: सोम–शनि, सुबह 8:00 – रात 8:00 · आपातकाल एवं ट्रॉमा: 24×7',
  // Set this to your deployed Admin Website URL (GitHub Pages or custom domain)
  adminPortalUrl: 'https://coderanand936941.github.io/aurelia-medicity-admin/',
  demoPatientAccount: {
    email: 'aarav.sharma@demo.aurelia.in',
    password: 'DemoUser@123',
    displayName: 'Aarav Sharma',
    phone: '+91 98765 43210',
  },
  departmentMailboxes: [
    { id: 'helpdesk', label: 'Patient Helpdesk', email: 'care@aureliamedicity.com' },
    { id: 'cardiology', label: 'Cardiology Desk', email: 'cardiology@aureliamedicity.com' },
    { id: 'neurology', label: 'Neurology & Spine Desk', email: 'neurology@aureliamedicity.com' },
    { id: 'orthopedics', label: 'Orthopedics Desk', email: 'ortho@aureliamedicity.com' },
    { id: 'pediatrics', label: 'Pediatrics & NICU Desk', email: 'pediatrics@aureliamedicity.com' },
    { id: 'oncology', label: 'Oncology Center Desk', email: 'oncology@aureliamedicity.com' },
    { id: 'billing', label: 'Billing & TPA Insurance', email: 'billing@aureliamedicity.com' },
    { id: 'diagnostics', label: 'Lab & Radiology Reports', email: 'diagnostics@aureliamedicity.com' },
    { id: 'admin', label: 'Hospital Administration', email: 'admin@aureliamedicity.com' },
  ],
};
