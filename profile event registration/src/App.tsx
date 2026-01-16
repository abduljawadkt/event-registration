import { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Preloader from './components/Preloader';
import AdminDashboard from './components/AdminDashboard';
import ThankYouPage from './components/ThankYouPage';
import IDCardDownload from './components/IDCardDownload';
import CheckInPage from './components/CheckInPage';

function App() {
  const [showContent, setShowContent] = useState(false);
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLogout = () => {
    window.location.pathname = '/';
  };

  const renderPage = () => {
    if (currentPath === '/admin' || currentPath === '/admin/') {
      return <AdminDashboard onLogout={handleLogout} />;
    }
    if (currentPath === '/thank-you' || currentPath === '/thank-you/') {
      return <ThankYouPage />;
    }
    if (currentPath === '/me' || currentPath === '/me/') {
      return <IDCardDownload />;
    }
    if (currentPath === '/checkin' || currentPath === '/checkin/') {
      return <CheckInPage />;
    }
    return <LandingPage />;
  };

  const skipPreloader =
    currentPath === '/admin' ||
    currentPath === '/admin/' ||
    currentPath === '/thank-you' ||
    currentPath === '/thank-you/' ||
    currentPath === '/checkin' ||
    currentPath === '/checkin/';

  return (
    <>
      {!showContent && !skipPreloader && (
        <Preloader onLoadComplete={() => setShowContent(true)} />
      )}
      {(showContent || skipPreloader) && renderPage()}
    </>
  );
}

export default App;
