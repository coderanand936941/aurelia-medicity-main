# Aurelia Medicity — Main Hospital Website (Patient & Public Portal)

A premium, modern, GitHub-Pages-ready super-specialty hospital website built with **React + Vite + Tailwind CSS + Firebase Auth/Firestore**.

It runs immediately in **Interactive Demo Mode** (with preloaded appointments, lab reports, prescriptions, billing invoices, and mailbox emails stored in `localStorage`) AND seamlessly connects to **live Firebase Auth + Firestore** using the exact same shared database and `firestore.rules` as the companion **Admin Website**.

## Key Features
- **Express 4-Step OPD & Video Booking** with PII-free double-booking slot protection (`appointment_slots`), digital printable OPD token slip, and automatic confirmation email.
- **Smart Symptom → Department Finder** (English & Hinglish keywords) that routes patients to the right specialty immediately.
- **Live Hospital Pulse Card** (ER wait time, beds, ICU, ambulances, doctors on duty — synced from Admin Portal via `hospital_stats/live`).
- **24×7 Emergency & Ambulance SOS Dispatch** (`emergency_requests`) with instant tracking code (`ER-XXXX`).
- **Doctor Directory & Profile Drawer** with specialty, today's availability, video consult, and language filters.
- **Preventive Health Checkup Packages** with category filters and online reservations (`package_bookings`).
- **Patient Portal Dashboard** (Upcoming appointments, Lab Reports & Prescriptions tables, Billing Invoices, Health Profile).
- **Integrated Hospital Mailbox & Mail Sender** for EVERY logged-in user (Inbox, Sent, Drafts, Starred, Archive, Trash, templates, attachments metadata, synced via `mail_messages` + `mail_queue` + optional EmailJS).
- **Bilingual EN / हिंदी UI Toggle** & Print-ready OPD Token / Lab / Invoice views.

## Quick Local Run
```bash
npm install
npm run dev
```

## Publish Demo on GitHub Pages
1. Create a new GitHub repo (e.g., `aurelia-medicity-main`) and push this folder to the `main` branch.
2. In GitHub: **Settings → Pages → Source → GitHub Actions**.
3. The included `.github/workflows/deploy.yml` auto-builds and publishes your site!
   - Vite uses `base: './'` and hash routing (`#/doctors`, `#/mailbox`), so every route works reliably on GitHub Pages subpaths.

## Connect Live Shared Firebase (Same DB as Admin Website)
1. Create a Firebase project at https://console.firebase.google.com/
2. Enable **Authentication** (Email/Password + Google) and **Cloud Firestore**.
3. Add your GitHub Pages domain (e.g. `username.github.io`) to **Authentication → Settings → Authorized domains**.
4. Copy `.env.example` → `.env` (or add the same keys as **GitHub Repository Secrets**) with your Firebase Web Config.
5. Deploy the shared rules & indexes ONCE (used by BOTH Main and Admin websites):
   ```bash
   npx firebase-tools login
   npx firebase-tools use <your-project-id>
   npx firebase-tools deploy --only firestore:rules,firestore:indexes
   ```
6. To create your first **Admin** account for the Admin Website: register normally once, then in Firebase Console → Firestore → `users/{uid}`, change `role` from `"patient"` to `"admin"`.

## Companion Admin Website
Open [ADMIN_WEBSITE_PROMPT.md](./ADMIN_WEBSITE_PROMPT.md) and paste that prompt into a new chat to generate the matching **Admin Website** sharing [SHARED_SCHEMA.md](./SHARED_SCHEMA.md) and [firestore.rules](./firestore.rules) with zero mismatch.
