import { useEffect, useState } from 'react';
import { getEvents } from '../services/event.service';
import { getRegistrations } from '../services/registration.service';

const CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

const formatDate = (dateValue) => {
  if (!dateValue) return 'TBD';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'TBD';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function Dashboard({ onNavigate }) {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const [eventsData, regsData] = await Promise.all([getEvents(), getRegistrations()]);
      setEvents(eventsData);
      setRegistrations(regsData);
    } catch (err) {
      setError(err.message || 'Unable to connect to the backend API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const totalEvents = events.length;
  const totalRegistrations = registrations.length;
  const totalCapacity = events.reduce((sum, event) => sum + (event.maxParticipants || 0), 0);
  const availableSeats = Math.max(0, totalCapacity - totalRegistrations);

  const categoryStats = CATEGORIES.map((category) => ({
    category,
    count: events.filter((event) => event.category === category).length,
  }));

  const upcomingEvents = events.slice(0, 4);
  const recentRegistrations = registrations.slice(0, 4);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Live summary of campus events and student registrations from MongoDB.</p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary" onClick={loadDashboard}>
            Refresh
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('register')}
          >
            + Register Student
          </button>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="card">
          <div className="loading-box">
            <span className="spinner" aria-hidden="true" />
            <span>Loading dashboard metrics...</span>
          </div>
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Key metrics">
            <div className="stat-card">
              <div className="stat-label">Total Events</div>
              <div className="stat-value">{totalEvents}</div>
              <div className="stat-note">Active events stored in database</div>
            </div>

            <div className="stat-card green">
              <div className="stat-label">Total Registrations</div>
              <div className="stat-value">{totalRegistrations}</div>
              <div className="stat-note">Verified student sign-ups</div>
            </div>

            <div className="stat-card sky">
              <div className="stat-label">Total Capacity</div>
              <div className="stat-value">{totalCapacity}</div>
              <div className="stat-note">Combined seats across all events</div>
            </div>

            <div className="stat-card amber">
              <div className="stat-label">Open Seats</div>
              <div className="stat-value">{availableSeats}</div>
              <div className="stat-note">Remaining seats available</div>
            </div>
          </section>

          <div className="two-col-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Upcoming Events</h2>
                  <p className="card-subtitle">Next scheduled campus activities</p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('events')}
                >
                  Manage All
                </button>
              </div>

              {upcomingEvents.length === 0 ? (
                <div className="empty-state">
                  <h3>No events yet</h3>
                  <p>Add campus events to start accepting registrations.</p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onNavigate('events')}
                  >
                    Add First Event
                  </button>
                </div>
              ) : (
                <div className="mini-list">
                  {upcomingEvents.map((event) => (
                    <div key={event._id} className="mini-item">
                      <div>
                        <div className="mini-item-title">{event.title}</div>
                        <div className="mini-item-sub">
                          {event.venue} &bull; {formatDate(event.eventDate)}
                        </div>
                      </div>
                      <span className="badge badge-workshop">
                        {event.registeredCount || 0}/{event.maxParticipants}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">Recent Registrations</h2>
                  <p className="card-subtitle">Latest enrolled students</p>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('registrations')}
                >
                  View All
                </button>
              </div>

              {recentRegistrations.length === 0 ? (
                <div className="empty-state">
                  <h3>No registrations yet</h3>
                  <p>Register students for available events using the form.</p>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onNavigate('register')}
                  >
                    Register Student
                  </button>
                </div>
              ) : (
                <div className="mini-list">
                  {recentRegistrations.map((reg) => (
                    <div key={reg._id} className="mini-item">
                      <div>
                        <div className="mini-item-title">{reg.studentName}</div>
                        <div className="mini-item-sub">
                          {reg.rollNumber} &bull; {reg.department}
                        </div>
                      </div>
                      <span className="badge badge-open">
                        {reg.eventId?.title || 'Deleted Event'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <section className="card" style={{ marginTop: '1.25rem' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Events by Category</h2>
                <p className="card-subtitle">Distribution across Workshop, Seminar, Hackathon, and Competition</p>
              </div>
            </div>

            <div className="category-list">
              {categoryStats.map((item) => {
                const pct =
                  totalEvents > 0 ? Math.round((item.count / totalEvents) * 100) : 0;
                return (
                  <div key={item.category} className="category-row">
                    <div className="category-row-top">
                      <strong>{item.category}</strong>
                      <span className="cell-secondary" style={{ margin: 0 }}>
                        {item.count} {item.count === 1 ? 'event' : 'events'} ({pct}%)
                      </span>
                    </div>
                    <div className="capacity-bar" style={{ marginTop: 0 }}>
                      <div className="capacity-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
