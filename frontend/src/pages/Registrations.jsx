import { useEffect, useMemo, useState } from 'react';
import { getRegistrations } from '../services/registration.service';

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

const getCategoryBadgeClass = (category) => {
  switch (category) {
    case 'Workshop':
      return 'badge-workshop';
    case 'Seminar':
      return 'badge-seminar';
    case 'Hackathon':
      return 'badge-hackathon';
    case 'Competition':
      return 'badge-competition';
    default:
      return 'badge-workshop';
  }
};

function Registrations({ onNavigate }) {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getRegistrations();
      setRegistrations(data);
    } catch (err) {
      setError(err.message || 'Failed to load student registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const filteredRegistrations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return registrations;
    return registrations.filter((reg) => {
      const eventTitle = reg.eventId?.title || '';
      return (
        reg.studentName.toLowerCase().includes(query) ||
        reg.rollNumber.toLowerCase().includes(query) ||
        reg.email.toLowerCase().includes(query) ||
        reg.department.toLowerCase().includes(query) ||
        eventTitle.toLowerCase().includes(query)
      );
    });
  }, [registrations, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>View Registrations</h1>
          <p>Complete list of registered students and their selected event details.</p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn btn-secondary" onClick={fetchRegistrations}>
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
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchRegistrations}>
            Retry
          </button>
        </div>
      )}

      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              Registered Students ({filteredRegistrations.length})
            </h2>
            <p className="card-subtitle">
              Showing {filteredRegistrations.length} of {registrations.length} records
            </p>
          </div>
        </div>

        <div className="toolbar">
          <input
            type="search"
            className="form-input"
            placeholder="Filter by student name, roll number, department, email, or event..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Filter registrations"
          />
        </div>

        {loading ? (
          <div className="loading-box">
            <span className="spinner" aria-hidden="true" />
            <span>Loading registrations...</span>
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="empty-state">
            <h3>{search.trim() ? 'No matching registrations' : 'No students registered yet'}</h3>
            <p>
              {search.trim()
                ? 'Try clearing your filter query.'
                : 'Register students using the Student Registration page to see them here.'}
            </p>
            {search.trim() ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('register')}
              >
                Register Student
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll Number</th>
                  <th>Department</th>
                  <th>Selected Event</th>
                  <th>Venue &amp; Date</th>
                  <th>Registered On</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((reg) => {
                  const event = reg.eventId;
                  return (
                    <tr key={reg._id}>
                      <td>
                        <div className="cell-primary">{reg.studentName}</div>
                        <div className="cell-secondary">{reg.email}</div>
                      </td>
                      <td>
                        <span className="roll-pill">{reg.rollNumber}</span>
                      </td>
                      <td>{reg.department}</td>
                      <td>
                        {event ? (
                          <div>
                            <div className="cell-primary">{event.title}</div>
                            <div style={{ marginTop: '0.25rem' }}>
                              <span className={`badge ${getCategoryBadgeClass(event.category)}`}>
                                {event.category}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="cell-secondary">Event removed</span>
                        )}
                      </td>
                      <td>
                        {event ? (
                          <div>
                            <div>{event.venue}</div>
                            <div className="cell-secondary">{formatDate(event.eventDate)}</div>
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        <span className="cell-secondary" style={{ fontSize: '0.84rem' }}>
                          {formatDate(reg.createdAt)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Registrations;
