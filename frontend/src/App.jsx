import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import RegistrationForm from './components/RegistrationForm';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Registrations from './pages/Registrations';

const VALID_PAGES = ['dashboard', 'events', 'register', 'registrations'];

const getPageFromHash = () => { 
  const hash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_PAGES.includes(hash) ? hash : 'dashboard';
};

function App() {
  const [activePage, setActivePage] = useState(getPageFromHash);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = (page) => {
    setActivePage(page);
    window.location.hash = page === 'dashboard' ? '/' : `/${page}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPage = () => {
    switch (activePage) {
      case 'events':
        return <Events />;
      case 'register':
        return (
          <div className="registration-page-wrap">
            <div className="page-header">
              <div>
                <h1>Student Registration</h1>
                <p>Select an available campus event and submit student details.</p>
              </div>
            </div>
            <RegistrationForm
              onGoToEvents={() => handleNavigate('events')}
              onGoToRegistrations={() => handleNavigate('registrations')}
            />
          </div>
        );
      case 'registrations':
        return <Registrations onNavigate={handleNavigate} />;
      case 'dashboard':
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="app-shell">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />
      <main className="main-content">{renderPage()}</main>
      <Footer />
    </div>
  );
}

export default App;
