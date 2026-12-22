import { createContext, useContext, useState, useCallback } from 'react';
import { COPY } from '../config/i18n';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [lang, setLang] = useState('en');
  const [route, setRoute] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    return hash || 'home';
  });
  const [bookingContext, setBookingContext] = useState(null); // { departmentId, doctorId }
  const [mailComposeContext, setMailComposeContext] = useState(null); // { toEmail, toName, subject, department }
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  const navigate = useCallback((nextRoute) => {
    setRoute(nextRoute);
    window.location.hash = `#/${nextRoute}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const notify = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const openBooking = useCallback(
    (ctx = null) => {
      setBookingContext(ctx);
      navigate('book');
    },
    [navigate]
  );

  const openMailboxCompose = useCallback(
    (ctx = null) => {
      setMailComposeContext(ctx);
      navigate('mailbox');
    },
    [navigate]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        t: COPY[lang],
        route,
        navigate,
        bookingContext,
        setBookingContext,
        openBooking,
        mailComposeContext,
        setMailComposeContext,
        openMailboxCompose,
        showAuthModal,
        setShowAuthModal,
        showEmergencyModal,
        setShowEmergencyModal,
        toasts,
        notify,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
