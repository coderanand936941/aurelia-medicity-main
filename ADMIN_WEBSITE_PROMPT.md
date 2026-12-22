# Copy-Paste Prompt for Admin Website (Second Chat)

Paste the entire block below into a new chat so your companion **Admin Website** matches the **exact same Firebase project, Firestore collections, field names, Auth roles, and `firestore.rules`** with zero mismatch:

---

```text
Build a premium, modern, GitHub-Pages-ready Hospital Admin & Staff Command Website called "Aurelia Medicity — Admin Portal" inside `C:\Users\vm909\.gemini\antigravity\scratch\aurelia-medicity-admin` using React + Vite + Tailwind CSS + Firebase Auth/Firestore + Lucide Icons.

CRITICAL REQUIREMENT — ZERO MISMATCH WITH MAIN WEBSITE:
This Admin Website MUST share the EXACT SAME Firebase project, Firestore collections, field names, enum values, lowercase email convention, and `firestore.rules` as the companion Main Website located at `C:\Users\vm909\.gemini\antigravity\scratch\aurelia-medicity-main`.
Before writing any code, READ these 3 files from the Main Website folder:
1. `C:\Users\vm909\.gemini\antigravity\scratch\aurelia-medicity-main\SHARED_SCHEMA.md`
2. `C:\Users\vm909\.gemini\antigravity\scratch\aurelia-medicity-main\firestore.rules`
3. `C:\Users\vm909\.gemini\antigravity\scratch\aurelia-medicity-main\firestore.indexes.json`
Copy `firestore.rules`, `firestore.indexes.json`, and `firebase.json` unchanged (do NOT introduce incompatible fields or weaken rules).

Design & Technical Stack:
- Same refined brand aesthetic as Main Website: Fraunces display font + Plus Jakarta Sans body font, Deep Teal `#0b4f4a`, Slate Navy `#0f2933`, Ivory `#fafbf9`, Sage Sand `#f2f4ef`, Gold `#c08a24` accents.
- Relative Vite `base: './'`, hash routing (`#/...`), and `.github/workflows/deploy.yml` so it publishes directly to GitHub Pages.
- Dual-Mode Data Service (`src/services/dataService.js`):
  1. Uses REAL Firebase Auth + Firestore when `VITE_FIREBASE_*` env vars are configured.
  2. Automatically runs in rich Interactive Demo Mode (persisted in `localStorage` with realistic pre-seeded multi-department hospital data) so GitHub Pages demos work immediately with a 1-click "Demo Super-Admin Login" button AND role switcher in Demo Mode (`admin` / `staff` / `doctor`).
- In Live Firebase Mode, enforce RBAC on the UI matching `firestore.rules`: only users whose `users/{uid}.role` is `'admin'`, `'staff'`, or `'doctor'` can enter the dashboard; show a clean "Access Denied — Admin/Staff Role Required" screen for `'patient'` accounts.
- Never allow non-admin self-role escalation (`role` is read from `users/{uid}`).

Required Admin Modules (all working CRUD + time-saving features for a big hospital):
1. **Executive Overview Dashboard**:
   - KPIs: Today's OPD Appointments, Pending ER Alerts, Unpaid Invoices, Unread Department Mail, Available Beds, Doctors On Duty.
   - Live Hospital Pulse Control Widget (`hospital_stats/live`): quick sliders/inputs to update `erWaitMinutes`, `availableBeds`, `availableIcuBeds`, `ambulancesReady`, `doctorsOnDuty`, `bloodBankStatus` — instantly reflected on the Main Website hero!
   - Quick Announcement Publisher (`announcements`) to push banners/camp notices live to the Main Website top strip.
2. **OPD Appointments & Queue Command (`appointments` + `appointment_slots`)**:
   - Filter by date, department, doctor, status, mode (`in-person` / `video`), search by `tokenCode` or patient name.
   - 1-click status progression: `pending` → `confirmed` → `checked-in` → `in-consultation` → `completed` / `cancelled` / `no-show`.
   - Assign/adjust `queuePosition`, attach `videoLink`, cancel & auto-release `appointment_slots/{slotKey}`, and auto-send status update email into the patient's `mail_messages`!
3. **24×7 Emergency & Ambulance Dispatch Console (`emergency_requests`)**:
   - Live priority-sorted queue (`critical` Red → `urgent` Amber → `standard`).
   - Dispatch actions: assign `assignedUnit` (e.g. `ALS-04`), set `etaMinutes`, update `status` (`requested` → `dispatched` → `en_route` → `arrived` → `resolved` / `cancelled`), and log action into `audit_logs`.
4. **Doctors & Departments Manager (`doctors`, `departments`, `health_packages`)**:
   - Add / Edit / Toggle active status for Doctors (including `slots`, `consultationFee`, `videoFee`, `availableToday`, `nextSlot`, `workingDays`).
   - Admin-only editing for Departments and Preventive Health Checkup Packages.
   - "One-Click Seed Sample Hospital Catalog" button for admins setting up a fresh Firestore database (writes `departments`, `doctors`, `health_packages`, `hospital_stats/live`, `announcements`).
5. **Medical Records & Lab/Rx Publisher (`medical_records`)**:
   - Create structured Lab Reports (`items: [{ label, value, unit, range, flag }]`) and Prescriptions (`items: [{ medicine, dosage, frequency, duration }]`) linked to `patientUid` — appears instantly in the patient's Main Website Portal!
   - Auto-notify patient via `mail_messages` when a report is published.
6. **Billing, Invoices & TPA Verification (`invoices`, `package_bookings`)**:
   - Create itemized invoices (`items`, `subtotal`, `tax`, `discount`, `total`, `dueDate`).
   - Verify pending payments (`pending_verification` → `paid` / `refunded`), print clean invoice receipt, and manage Health Package reservations.
7. **Unified Staff/Admin Mailbox & Mail Sender (`mail_messages` + `mail_queue` + optional EmailJS)**:
   - Shared real-time Inbox/Sent/Drafts/Starred/Archive/Trash synced directly with every logged-in patient's Mailbox on the Main Website!
   - Filter Inbox by Department Desk (`helpdesk`, `cardiology`, `neurology`, `orthopedics`, `pediatrics`, `oncology`, `billing`, `diagnostics`, `admin`).
   - Rich Compose/Reply modal with quick templates (Appointment Confirmation, Report Ready, Billing Receipt, TPA Update, Discharge Follow-Up), priority flag, attachment metadata, and optional bulk notification sender to patients.
   - ALWAYS store `senderEmail` and `recipientEmail` in lowercase, include `senderRole: user.role`, and queue outbound mail in `mail_queue` (`{ to: [...], senderUid, senderEmail, message: { subject, text, html }, status: 'queued', createdAt: serverTimestamp() }`).
8. **User & Role Management (`users`) [Admin Only]**:
   - View all registered users, search by email/name, and safely promote/assign `role` (`patient | doctor | staff | admin`) and `departmentId`.
9. **Reviews Moderation (`reviews`), Public Inquiries (`inquiries`) & Immutable Audit Logs (`audit_logs`)**:
   - Approve/reject patient reviews before they show on the Main Website.
   - Resolve/update contact form inquiries from the Main Website.
   - Automatically append key staff/admin actions (role change, ambulance dispatch, invoice verified, record published) to `audit_logs` (`actorUid`, `actorEmail`, `actorName`, `actorRole`, `action`, `resourceType`, `resourceId`, `summary`, `severity`, `createdAt`).

Verification:
- Run `npm install` and `npm run build` and ensure zero build errors.
- Confirm every Firestore write matches `firestore.rules` `noExtraKeys` / validator rules (especially `serverTimestamp()` for `createdAt`/`updatedAt`, no extra fields, and lowercase emails).
- Add a clean `README.md` with GitHub Pages deployment steps and a link back to the Main Website (`mainWebsiteUrl` in `src/config/hospitalConfig.js`).
```
