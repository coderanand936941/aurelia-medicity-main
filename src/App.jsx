import { useEffect, useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import EmergencyModal from './components/EmergencyModal';
import ToastHost from './components/ToastHost';
import HomePage from './pages/HomePage';
import DoctorsPage from './pages/DoctorsPage';
import BookingPage from './pages/BookingPage';
import PackagesPage from './pages/PackagesPage';
import PortalPage from './pages/PortalPage';
import MailboxPage from './pages/MailboxPage';
import ContactPage from './pages/ContactPage';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import {
  getAnnouncements,
  getApprovedReviews,
  getDepartments,
  getDoctors,
  getHealthPackages,
  getHospitalStats,
  getMyMailMessages,
} from './services/dataService';

function Shell() {
  const { route, navigate } = useApp();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [packages, setPackages] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [unreadMailCount, setUnreadMailCount] = useState(0);

  const loadPublic = useCallback(async () => {
    const [st, anns, depts, docs, pkgs, revs] = await Promise.all([
      getHospitalStats(),
      getAnnouncements(),
      getDepartments(),
      getDoctors(),
      getHealthPackages(),
      getApprovedReviews(),
    ]);
    setStats(st);
    setAnnouncements(anns);
    setDepartments(depts);
    setDoctors(docs);
    setPackages(pkgs);
    setReviews(revs);
  }, []);

  const refreshUnread = useCallback(async () => {
    if (!user?.uid) {
      setUnreadMailCount(0);
      return;
    }
    try {
      const list = await getMyMailMessages(user);
      const myEmail = (user.email || '').toLowerCase();
      const unread = list.filter(
        (m) =>
          m.status === 'sent' &&
          !m.isRead &&
          (m.recipientUid === user.uid || (m.recipientEmail || '').toLowerCase() === myEmail) &&
          !(m.trashedBy || []).includes(user.uid)
      ).length;
      setUnreadMailCount(unread);
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    loadPublic();
  }, [loadPublic]);

  useEffect(() => {
    refreshUnread();
  }, [refreshUnread]);

  // Keep React route synced with browser hash back/forward buttons
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace(/^#\/?/, '') || 'home';
      if (h !== route) navigate(h);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [route, navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-brand-900">
      <Navbar unreadMailCount={unreadMailCount} announcement={announcements[0] || null} />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            stats={stats}
            departments={departments}
            doctors={doctors}
            packages={packages}
            reviews={reviews}
            onRefreshReviews={loadPublic}
          />
        )}
        {route === 'doctors' && <DoctorsPage departments={departments} doctors={doctors} />}
        {route === 'book' && (
          <BookingPage
            departments={departments}
            doctors={doctors}
            onBookingComplete={refreshUnread}
          />
        )}
        {route === 'packages' && <PackagesPage packages={packages} />}
        {route === 'portal' && (
          <PortalPage unreadMailCount={unreadMailCount} onDataChanged={refreshUnread} />
        )}
        {route === 'mailbox' && <MailboxPage onUnreadChange={setUnreadMailCount} />}
        {route === 'contact' && <ContactPage departments={departments} />}
      </main>

      <Footer />
      <AuthModal />
      <EmergencyModal stats={stats} />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Shell />
      </AppProvider>
    </AuthProvider>
  );
}
