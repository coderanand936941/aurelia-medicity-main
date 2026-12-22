import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, firebaseReady, COLLECTIONS } from '../config/firebase';
import { dispatchViaEmailJs } from '../config/emailConfig';
import {
  INITIAL_STATS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DEPARTMENTS,
  INITIAL_DOCTORS,
  INITIAL_PACKAGES,
  INITIAL_REVIEWS,
  buildDemoSeedForPatient,
} from '../data/seedData';

const STORAGE_KEY = 'aurelia_medicity_demo_store_v1';

const genId = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const genToken = (prefix = 'AM') =>
  `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`;

export const makeSlotKey = (doctorId, date, timeSlot) =>
  `${doctorId}_${date}_${timeSlot.replace(':', '')}`;

function normalizeTimestamp(val) {
  if (!val) return new Date().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val?.toDate === 'function') return val.toDate().toISOString();
  if (val instanceof Date) return val.toISOString();
  return new Date().toISOString();
}

function normalizeDoc(snap) {
  const data = snap.data();
  return {
    ...data,
    id: snap.id,
    createdAt: data.createdAt ? normalizeTimestamp(data.createdAt) : undefined,
    updatedAt: data.updatedAt ? normalizeTimestamp(data.updatedAt) : undefined,
  };
}

function readDemoStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupted local storage
  }
  const fresh = {
    stats: INITIAL_STATS,
    announcements: INITIAL_ANNOUNCEMENTS,
    departments: INITIAL_DEPARTMENTS,
    doctors: INITIAL_DOCTORS,
    packages: INITIAL_PACKAGES,
    reviews: INITIAL_REVIEWS,
    users: {},
    appointments: [],
    appointmentSlots: {},
    packageBookings: [],
    medicalRecords: [],
    invoices: [],
    emergencyRequests: [],
    mailMessages: [],
    mailQueue: [],
    inquiries: [],
    seededUsers: {},
  };
  writeDemoStore(fresh);
  return fresh;
}

function writeDemoStore(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('[DemoStore] Unable to persist:', err);
  }
}

export function ensureDemoPatientData(user) {
  if (!user?.uid) return;
  const store = readDemoStore();
  if (store.seededUsers?.[user.uid]) return;
  const seed = buildDemoSeedForPatient(
    user.uid,
    user.displayName || 'Patient',
    user.email || 'patient@demo.aurelia.in',
    user.phone || '+91 98765 43210'
  );
  store.appointments.unshift(...seed.appointments);
  store.medicalRecords.unshift(...seed.records);
  store.invoices.unshift(...seed.invoices);
  store.mailMessages.unshift(...seed.mail);
  for (const apt of seed.appointments) {
    if (apt.status !== 'cancelled') {
      store.appointmentSlots[makeSlotKey(apt.doctorId, apt.date, apt.timeSlot)] = {
        doctorId: apt.doctorId,
        date: apt.date,
        timeSlot: apt.timeSlot,
        patientUid: user.uid,
        appointmentId: apt.id,
      };
    }
  }
  store.seededUsers = store.seededUsers || {};
  store.seededUsers[user.uid] = true;
  writeDemoStore(store);
}

// ============================================================
// PUBLIC CATALOG & LIVE HOSPITAL DATA
// ============================================================

export async function getHospitalStats() {
  if (firebaseReady) {
    try {
      const snap = await getDoc(doc(db, COLLECTIONS.HOSPITAL_STATS, 'live'));
      if (snap.exists()) return normalizeDoc(snap);
    } catch (e) {
      console.warn('[Firestore] Falling back to default stats:', e.message);
    }
  }
  return readDemoStore().stats || INITIAL_STATS;
}

export async function getAnnouncements() {
  if (firebaseReady) {
    try {
      const q = query(
        collection(db, COLLECTIONS.ANNOUNCEMENTS),
        where('active', '==', true),
        limit(5)
      );
      const snap = await getDocs(q);
      if (!snap.empty) return snap.docs.map(normalizeDoc);
    } catch (e) {
      console.warn('[Firestore] Announcements fallback:', e.message);
    }
  }
  return (readDemoStore().announcements || INITIAL_ANNOUNCEMENTS).filter((a) => a.active);
}

export async function getDepartments() {
  if (firebaseReady) {
    try {
      const snap = await getDocs(collection(db, COLLECTIONS.DEPARTMENTS));
      if (!snap.empty) {
        return snap.docs.map(normalizeDoc).sort((a, b) => (a.order || 99) - (b.order || 99));
      }
    } catch (e) {
      console.warn('[Firestore] Departments fallback:', e.message);
    }
  }
  return readDemoStore().departments || INITIAL_DEPARTMENTS;
}

export async function getDoctors() {
  if (firebaseReady) {
    try {
      const snap = await getDocs(collection(db, COLLECTIONS.DOCTORS));
      if (!snap.empty) {
        return snap.docs.map(normalizeDoc).filter((d) => d.active !== false);
      }
    } catch (e) {
      console.warn('[Firestore] Doctors fallback:', e.message);
    }
  }
  return (readDemoStore().doctors || INITIAL_DOCTORS).filter((d) => d.active !== false);
}

export async function getHealthPackages() {
  if (firebaseReady) {
    try {
      const snap = await getDocs(collection(db, COLLECTIONS.HEALTH_PACKAGES));
      if (!snap.empty) {
        return snap.docs.map(normalizeDoc).filter((p) => p.active !== false);
      }
    } catch (e) {
      console.warn('[Firestore] Packages fallback:', e.message);
    }
  }
  return (readDemoStore().packages || INITIAL_PACKAGES).filter((p) => p.active !== false);
}

export async function getApprovedReviews() {
  if (firebaseReady) {
    try {
      const q = query(
        collection(db, COLLECTIONS.REVIEWS),
        where('approved', '==', true),
        orderBy('createdAt', 'desc'),
        limit(12)
      );
      const snap = await getDocs(q);
      if (!snap.empty) return snap.docs.map(normalizeDoc);
    } catch (e) {
      console.warn('[Firestore] Reviews fallback:', e.message);
    }
  }
  return (readDemoStore().reviews || INITIAL_REVIEWS).filter((r) => r.approved);
}

export async function submitReview(user, { departmentId, departmentName, doctorName, rating, title, comment }) {
  const payload = {
    authorUid: user.uid,
    authorName: user.displayName || 'Verified Patient',
    departmentId,
    departmentName,
    doctorName: doctorName || '',
    rating: Number(rating),
    title: title.trim(),
    comment: comment.trim(),
    approved: false, // Enforced by firestore.rules; Admin approves!
  };
  if (firebaseReady) {
    const ref = await addDoc(collection(db, COLLECTIONS.REVIEWS), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { ...payload, id: ref.id, createdAt: new Date().toISOString() };
  }
  const store = readDemoStore();
  const created = { ...payload, id: genId('rev'), createdAt: new Date().toISOString() };
  store.reviews.unshift(created);
  writeDemoStore(store);
  return created;
}

// ============================================================
// USER PROFILE
// ============================================================

export async function getUserProfile(uid) {
  if (firebaseReady) {
    const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid));
    if (snap.exists()) return normalizeDoc(snap);
    return null;
  }
  const store = readDemoStore();
  return store.users[uid] || null;
}

export async function createUserProfile(profile) {
  const nowIso = new Date().toISOString();
  const docData = {
    uid: profile.uid,
    email: (profile.email || '').toLowerCase(),
    displayName: profile.displayName || 'Patient',
    phone: profile.phone || '',
    role: 'patient', // Enforced by firestore.rules on self-create
    departmentId: null,
    bloodGroup: profile.bloodGroup || null,
    dateOfBirth: profile.dateOfBirth || null,
    gender: profile.gender || null,
    address: profile.address || null,
    emergencyContact: profile.emergencyContact || null,
    allergies: profile.allergies || [],
    preferredLanguage: profile.preferredLanguage || 'en',
    photoURL: profile.photoURL || null,
  };
  if (firebaseReady) {
    await setDoc(doc(db, COLLECTIONS.USERS, profile.uid), {
      ...docData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...docData, createdAt: nowIso, updatedAt: nowIso };
  }
  const store = readDemoStore();
  const stored = { ...docData, createdAt: nowIso, updatedAt: nowIso };
  store.users[profile.uid] = stored;
  writeDemoStore(store);
  return stored;
}

export async function updateUserProfile(uid, updates) {
  // Never allow client to touch role, uid, departmentId, or createdAt
  const { role, uid: _u, departmentId, createdAt, ...safeUpdates } = updates;
  if (firebaseReady) {
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      ...safeUpdates,
      updatedAt: serverTimestamp(),
    });
    return getUserProfile(uid);
  }
  const store = readDemoStore();
  store.users[uid] = {
    ...(store.users[uid] || {}),
    ...safeUpdates,
    updatedAt: new Date().toISOString(),
  };
  writeDemoStore(store);
  return store.users[uid];
}

// ============================================================
// APPOINTMENTS & PII-FREE SLOT LOCKING
// ============================================================

export async function getBookedSlots(doctorId, date) {
  if (firebaseReady) {
    try {
      const q = query(
        collection(db, COLLECTIONS.APPOINTMENT_SLOTS),
        where('doctorId', '==', doctorId),
        where('date', '==', date)
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => d.data().timeSlot);
    } catch (e) {
      console.warn('[Firestore] Slot check fallback:', e.message);
    }
  }
  const store = readDemoStore();
  return Object.values(store.appointmentSlots || {})
    .filter((s) => s.doctorId === doctorId && s.date === date)
    .map((s) => s.timeSlot);
}

export async function getMyAppointments(uid) {
  if (firebaseReady) {
    const q = query(
      collection(db, COLLECTIONS.APPOINTMENTS),
      where('patientUid', '==', uid),
      orderBy('date', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeDoc);
  }
  const store = readDemoStore();
  return (store.appointments || [])
    .filter((a) => a.patientUid === uid)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export async function bookAppointment(user, details) {
  const tokenCode = genToken('AM');
  const cleanEmail = (details.patientEmail || user.email || '').toLowerCase();
  const slotKey = makeSlotKey(details.doctorId, details.date, details.timeSlot);
  const fee = details.mode === 'video' ? details.videoFee : details.consultationFee;

  const baseData = {
    tokenCode,
    patientUid: user.uid,
    patientName: details.patientName.trim(),
    patientEmail: cleanEmail,
    patientPhone: details.patientPhone.trim(),
    patientAge: Number(details.patientAge) || 0,
    patientGender: details.patientGender || 'Not specified',
    doctorId: details.doctorId,
    doctorName: details.doctorName,
    departmentId: details.departmentId,
    departmentName: details.departmentName,
    mode: details.mode,
    date: details.date,
    timeSlot: details.timeSlot,
    consultationFee: fee,
    symptoms: (details.symptoms || '').trim(),
    status: 'confirmed',
    paymentStatus: 'unpaid',
  };

  let createdApt;
  if (firebaseReady) {
    // Do NOT send staff-managed fields (queuePosition, videoLink) on patient create per firestore.rules
    const aptRef = await addDoc(collection(db, COLLECTIONS.APPOINTMENTS), {
      ...baseData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    // Create PII-free double-booking lock
    try {
      await setDoc(doc(db, COLLECTIONS.APPOINTMENT_SLOTS, slotKey), {
        doctorId: details.doctorId,
        date: details.date,
        timeSlot: details.timeSlot,
        patientUid: user.uid,
        appointmentId: aptRef.id,
        createdAt: serverTimestamp(),
      });
    } catch (lockErr) {
      console.warn('[SlotLock] Notice:', lockErr.message);
    }
    createdApt = {
      ...baseData,
      queuePosition: 1,
      videoLink: null,
      id: aptRef.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } else {
    const store = readDemoStore();
    if (store.appointmentSlots[slotKey]) {
      throw new Error('This slot was just booked. Please pick another time slot.');
    }
    const id = genId('apt');
    createdApt = {
      ...baseData,
      queuePosition: Math.floor(1 + Math.random() * 6),
      videoLink: details.mode === 'video' ? `https://meet.jit.si/aurelia-${tokenCode.toLowerCase()}` : null,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.appointments.unshift(createdApt);
    store.appointmentSlots[slotKey] = {
      doctorId: details.doctorId,
      date: details.date,
      timeSlot: details.timeSlot,
      patientUid: user.uid,
      appointmentId: id,
    };
    // Also create a demo invoice so the billing tab stays live
    store.invoices.unshift({
      id: genId('inv'),
      invoiceNumber: genToken('INV'),
      patientUid: user.uid,
      patientName: createdApt.patientName,
      patientEmail: cleanEmail,
      appointmentId: id,
      description: `${details.mode === 'video' ? 'Video' : 'OPD'} Consultation — ${details.doctorName}`,
      items: [{ name: `${details.departmentName} Consultation`, qty: 1, amount: fee }],
      subtotal: fee,
      tax: 0,
      discount: 0,
      total: fee,
      status: 'unpaid',
      paymentMethod: null,
      paymentReference: null,
      issuedDate: new Date().toISOString().split('T')[0],
      dueDate: details.date,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    writeDemoStore(store);
  }

  // Send automatic confirmation email into user's Mailbox + outbound mail_queue
  try {
    await sendMailMessage(user, {
      recipientUid: user.uid,
      recipientName: createdApt.patientName,
      recipientEmail: cleanEmail,
      recipientDepartment: details.departmentId,
      subject: `Appointment Confirmed — Token ${tokenCode} (${details.departmentName})`,
      body: [
        `Dear ${createdApt.patientName},`,
        '',
        `Your ${details.mode === 'video' ? 'Video Consultation' : 'In-Person OPD'} appointment is confirmed.`,
        '',
        `Digital Token: ${tokenCode}`,
        `Doctor: ${details.doctorName}`,
        `Department: ${details.departmentName}`,
        `Date & Time: ${details.date} at ${details.timeSlot}`,
        `Consultation Fee: ₹${fee}`,
        createdApt.videoLink ? `Video Room Link: ${createdApt.videoLink}` : '',
        '',
        'You can manage, reschedule, or print your OPD token pass inside Patient Portal → My Appointments.',
        '',
        'Warm regards,',
        'Aurelia Medicity Patient Care Team',
      ]
        .filter(Boolean)
        .join('\n'),
      category: 'appointment',
      priority: 'high',
      status: 'sent',
      asSystemNote: true,
    });
  } catch (mailErr) {
    console.warn('[AutoMail] Confirmation mail skipped:', mailErr.message);
  }

  return createdApt;
}

export async function cancelAppointment(apt) {
  const slotKey = makeSlotKey(apt.doctorId, apt.date, apt.timeSlot);
  if (firebaseReady) {
    await updateDoc(doc(db, COLLECTIONS.APPOINTMENTS, apt.id), {
      status: 'cancelled',
      updatedAt: serverTimestamp(),
    });
    try {
      await deleteDoc(doc(db, COLLECTIONS.APPOINTMENT_SLOTS, slotKey));
    } catch {
      // slot might already be removed
    }
    return;
  }
  const store = readDemoStore();
  store.appointments = store.appointments.map((a) =>
    a.id === apt.id ? { ...a, status: 'cancelled', updatedAt: new Date().toISOString() } : a
  );
  delete store.appointmentSlots[slotKey];
  writeDemoStore(store);
}

// ============================================================
// HEALTH PACKAGE BOOKINGS
// ============================================================

export async function bookHealthPackage(user, pkg, { preferredDate, phone }) {
  const payload = {
    patientUid: user.uid,
    patientName: user.displayName || 'Patient',
    patientEmail: (user.email || '').toLowerCase(),
    patientPhone: phone || user.phone || '',
    packageId: pkg.id,
    packageName: pkg.name,
    price: pkg.price,
    preferredDate,
    status: 'pending',
  };
  let created;
  if (firebaseReady) {
    const ref = await addDoc(collection(db, COLLECTIONS.PACKAGE_BOOKINGS), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    created = { ...payload, id: ref.id, createdAt: new Date().toISOString() };
  } else {
    const store = readDemoStore();
    created = { ...payload, id: genId('pkgb'), createdAt: new Date().toISOString() };
    store.packageBookings.unshift(created);
    writeDemoStore(store);
  }
  return created;
}

export async function getMyPackageBookings(uid) {
  if (firebaseReady) {
    const q = query(
      collection(db, COLLECTIONS.PACKAGE_BOOKINGS),
      where('patientUid', '==', uid)
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeDoc);
  }
  return (readDemoStore().packageBookings || []).filter((b) => b.patientUid === uid);
}

// ============================================================
// MEDICAL RECORDS & BILLING INVOICES
// ============================================================

export async function getMyMedicalRecords(uid) {
  if (firebaseReady) {
    const q = query(
      collection(db, COLLECTIONS.MEDICAL_RECORDS),
      where('patientUid', '==', uid),
      orderBy('date', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeDoc);
  }
  return (readDemoStore().medicalRecords || [])
    .filter((r) => r.patientUid === uid)
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export async function getMyInvoices(uid) {
  if (firebaseReady) {
    const q = query(
      collection(db, COLLECTIONS.INVOICES),
      where('patientUid', '==', uid),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(normalizeDoc);
  }
  return (readDemoStore().invoices || [])
    .filter((i) => i.patientUid === uid)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function submitInvoicePaymentReference(invoiceId, { paymentMethod, paymentReference }) {
  if (firebaseReady) {
    // Matches strict firestore.rules: patients request verification, staff marks 'paid'
    await updateDoc(doc(db, COLLECTIONS.INVOICES, invoiceId), {
      status: 'pending_verification',
      paymentMethod,
      paymentReference,
      updatedAt: serverTimestamp(),
    });
    return { status: 'pending_verification' };
  }
  const store = readDemoStore();
  store.invoices = store.invoices.map((inv) =>
    inv.id === invoiceId
      ? {
          ...inv,
          status: 'paid', // Instant confirmation inside interactive demo mode
          paymentMethod,
          paymentReference,
          updatedAt: new Date().toISOString(),
        }
      : inv
  );
  writeDemoStore(store);
  return { status: 'paid' };
}

// ============================================================
// EMERGENCY & AMBULANCE DISPATCH
// ============================================================

export async function createEmergencyRequest(user, payload) {
  const trackingCode = genToken('ER');
  const publicData = {
    trackingCode,
    requesterUid: user?.uid || null,
    patientName: payload.patientName.trim(),
    phone: payload.phone.trim(),
    severity: payload.severity,
    type: payload.type,
    location: payload.location.trim(),
    landmark: (payload.landmark || '').trim(),
    notes: (payload.notes || '').trim(),
    status: 'requested',
  };
  if (firebaseReady) {
    // Do NOT send staff-only dispatch fields (assignedUnit, etaMinutes) on public create
    const ref = await addDoc(collection(db, COLLECTIONS.EMERGENCY_REQUESTS), {
      ...publicData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...publicData,
      id: ref.id,
      etaMinutes: payload.severity === 'critical' ? 9 : 16,
      createdAt: new Date().toISOString(),
    };
  }
  const store = readDemoStore();
  const created = {
    ...publicData,
    assignedUnit: null,
    etaMinutes: payload.severity === 'critical' ? 9 : 16,
    id: genId('er'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  store.emergencyRequests.unshift(created);
  writeDemoStore(store);
  return created;
}

export async function getMyEmergencyRequests(uid) {
  if (!uid) return [];
  if (firebaseReady) {
    try {
      const q = query(
        collection(db, COLLECTIONS.EMERGENCY_REQUESTS),
        where('requesterUid', '==', uid)
      );
      const snap = await getDocs(q);
      return snap.docs.map(normalizeDoc);
    } catch {
      return [];
    }
  }
  return (readDemoStore().emergencyRequests || []).filter((e) => e.requesterUid === uid);
}

// ============================================================
// CONTACT INQUIRIES
// ============================================================

export async function submitInquiry(payload) {
  const data = {
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone.trim(),
    subject: payload.subject.trim(),
    message: payload.message.trim(),
    departmentId: payload.departmentId || 'helpdesk',
    status: 'new',
  };
  if (firebaseReady) {
    const ref = await addDoc(collection(db, COLLECTIONS.INQUIRIES), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...data, id: ref.id };
  }
  const store = readDemoStore();
  const created = { ...data, id: genId('inq'), createdAt: new Date().toISOString() };
  store.inquiries.unshift(created);
  writeDemoStore(store);
  return created;
}

// ============================================================
// BUILT-IN MAIL SENDER & UNIFIED MAILBOX
// ============================================================

export async function getMyMailMessages(user) {
  if (!user?.uid) return [];
  const emailLower = (user.email || '').toLowerCase();
  if (firebaseReady) {
    const results = new Map();
    const nonDraftStatuses = ['sent', 'delivered', 'read', 'replied', 'archived'];
    const queries = [
      query(collection(db, COLLECTIONS.MAIL_MESSAGES), where('senderUid', '==', user.uid)),
      query(collection(db, COLLECTIONS.MAIL_MESSAGES), where('recipientUid', '==', user.uid), where('status', 'in', nonDraftStatuses)),
      ...(emailLower
        ? [query(collection(db, COLLECTIONS.MAIL_MESSAGES), where('recipientEmail', '==', emailLower), where('status', 'in', nonDraftStatuses))]
        : []),
    ];
    for (const q of queries) {
      try {
        const snap = await getDocs(q);
        snap.docs.forEach((d) => results.set(d.id, normalizeDoc(d)));
      } catch (e) {
        console.warn('[Mail] Query partial:', e.message);
      }
    }
    return Array.from(results.values()).sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
  }
  const store = readDemoStore();
  return (store.mailMessages || [])
    .filter(
      (m) =>
        m.senderUid === user.uid ||
        m.recipientUid === user.uid ||
        (m.recipientEmail || '').toLowerCase() === emailLower ||
        (m.senderEmail || '').toLowerCase() === emailLower
    )
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}

export async function sendMailMessage(user, mailInput) {
  const senderEmail = (user.email || '').toLowerCase();
  const recipientEmail = (mailInput.recipientEmail || '').trim().toLowerCase();
  const isDraft = mailInput.status === 'draft';

  const messageData = {
    threadId: mailInput.threadId || genId('thr'),
    senderUid: user.uid,
    senderName: user.displayName || 'Patient',
    senderEmail,
    // Always use authenticated user's profile role so firestore.rules match strictly!
    senderRole: user.role || 'patient',
    recipientUid: mailInput.recipientUid || null,
    recipientName: mailInput.recipientName || recipientEmail,
    recipientEmail,
    recipientDepartment: mailInput.recipientDepartment || null,
    subject: mailInput.subject.trim(),
    body: mailInput.body.trim(),
    category: mailInput.category || 'general',
    priority: mailInput.priority || 'normal',
    status: isDraft ? 'draft' : 'sent',
    isRead: Boolean(mailInput.asSystemNote ? false : false),
    starredBy: [],
    archivedBy: [],
    trashedBy: [],
    attachments: mailInput.attachments || [],
  };

  let saved;
  if (firebaseReady) {
    const ref = await addDoc(collection(db, COLLECTIONS.MAIL_MESSAGES), {
      ...messageData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    saved = {
      ...messageData,
      id: ref.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (!isDraft && recipientEmail) {
      try {
        await addDoc(collection(db, COLLECTIONS.MAIL_QUEUE), {
          to: [recipientEmail],
          senderUid: user.uid,
          senderEmail,
          message: {
            subject: messageData.subject,
            text: messageData.body,
            html: `<div style="font-family:sans-serif;line-height:1.6;color:#0f2933"><p>${messageData.body
              .replace(/</g, '&lt;')
              .replace(/\n/g, '<br/>')}</p><hr/><small style="color:#64748b">Sent via Aurelia Medicity Mailbox · ${messageData.senderName} (${senderEmail})</small></div>`,
          },
          status: 'queued',
          createdAt: serverTimestamp(),
        });
      } catch (qErr) {
        console.warn('[MailQueue] Queuing skipped:', qErr.message);
      }
    }
  } else {
    const store = readDemoStore();
    saved = {
      ...messageData,
      id: genId('mail'),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.mailMessages.unshift(saved);
    if (!isDraft && recipientEmail) {
      store.mailQueue.unshift({
        id: genId('mq'),
        to: [recipientEmail],
        senderUid: user.uid,
        senderEmail,
        message: { subject: saved.subject, text: saved.body },
        status: 'queued',
        createdAt: saved.createdAt,
      });
    }
    writeDemoStore(store);
  }

  // Optional direct browser email delivery via EmailJS if user added keys
  let externalDelivery = { sent: false, reason: 'in_app_and_queue_only' };
  if (!isDraft && recipientEmail && !mailInput.asSystemNote) {
    externalDelivery = await dispatchViaEmailJs({
      toEmail: recipientEmail,
      toName: messageData.recipientName,
      fromName: messageData.senderName,
      fromEmail: senderEmail,
      subject: messageData.subject,
      body: messageData.body,
      priority: messageData.priority,
    });
  }

  return { message: saved, externalDelivery };
}

export async function updateMailFlags(messageId, uid, action) {
  const applyAction = (m) => {
    const next = { ...m, updatedAt: new Date().toISOString() };
    const toggle = (arr = []) => (arr.includes(uid) ? arr.filter((x) => x !== uid) : [...arr, uid]);
    if (action === 'markRead') next.isRead = true;
    if (action === 'markUnread') next.isRead = false;
    if (action === 'toggleStar') next.starredBy = toggle(m.starredBy);
    if (action === 'toggleArchive') next.archivedBy = toggle(m.archivedBy);
    if (action === 'toggleTrash') next.trashedBy = toggle(m.trashedBy);
    return next;
  };

  if (firebaseReady) {
    const ref = doc(db, COLLECTIONS.MAIL_MESSAGES, messageId);
    const snap = await getDoc(ref);
    if (!snap.exists()) return;
    const updated = applyAction(snap.data());
    await updateDoc(ref, {
      isRead: updated.isRead ?? false,
      starredBy: updated.starredBy || [],
      archivedBy: updated.archivedBy || [],
      trashedBy: updated.trashedBy || [],
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const store = readDemoStore();
  store.mailMessages = store.mailMessages.map((m) => (m.id === messageId ? applyAction(m) : m));
  writeDemoStore(store);
}

export async function deleteDraftMail(messageId) {
  if (firebaseReady) {
    await deleteDoc(doc(db, COLLECTIONS.MAIL_MESSAGES, messageId));
    return;
  }
  const store = readDemoStore();
  store.mailMessages = store.mailMessages.filter((m) => m.id !== messageId);
  writeDemoStore(store);
}
