const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'events', label: 'Manage Events' },
  { id: 'register', label: 'Student Registration' },
  { id: 'registrations', label: 'View Registrations' },
];

function Navbar({ activePage, onNavigate }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button
          type="button"
          className="brand"
          onClick={() => onNavigate('dashboard')}
        >
          <span className="brand-icon" aria-hidden="true">
            CE
          </span>
          <span>
            <span className="brand-title">Campus Event Hub</span>
            <span className="brand-subtitle">Registration Management System</span>
          </span>
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-btn ${activePage === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
              aria-current={activePage === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
