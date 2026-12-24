import { useEffect, useState } from 'react';
import { getEvents } from '../services/event.service';
import { createRegistration } from '../services/registration.service';

const INITIAL_FORM = {
  studentName: '',
  rollNumber: '',
  email: '',
  department: '',
  eventId: '',
};

const formatDate = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function RegistrationForm({ onRegistrationCreated, onGoToEvents, onGoToRegistrations }) {
  const [events, setEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadEvents = async () => {
    try {
      setLoadingEvents(true);
      const data = await getEvents();
      setEvents(data);
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Unable to load available events.',
      });
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const selectedEvent = events.find((event) => event._id === formData.eventId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (
      !formData.studentName.trim() ||
      !formData.rollNumber.trim() ||
      !formData.email.trim() ||
      !formData.department.trim() ||
      !formData.eventId
    ) {
      setFeedback({
        type: 'error',
        message: 'All fields are mandatory. Please complete the form before submitting.',
      });
      return;
    }

    const emailRegex = /^\S+@\S+\.\S+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setFeedback({
        type: 'error',
        message: 'Please enter a valid email address.',
      });
      return;
    }

    try {
      setSubmitting(true);
      const created = await createRegistration({
        studentName: formData.studentName.trim(),
        rollNumber: formData.rollNumber.trim().toUpperCase(),
        email: formData.email.trim().toLowerCase(),
        department: formData.department.trim(),
        eventId: formData.eventId,
      });

      setFormData(INITIAL_FORM);
      setFeedback({
        type: 'success',
        message: `${created.studentName} (${created.rollNumber}) has been registered for "${
          created.eventId?.title || 'the selected event'
        }".`,
      });
      await loadEvents();
      if (onRegistrationCreated) {
        onRegistrationCreated(created);
      }
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Registration failed. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Register for a Campus Event</h2>
          <p className="card-subtitle">
            Each student can register only once per event. All fields are required.
          </p>
        </div>
        {onGoToRegistrations && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onGoToRegistrations}>
            View Registered Students
          </button>
        )}
      </div>

      {feedback && (
        <div className={`alert alert-${feedback.type}`} role="alert">
          <span>{feedback.message}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
          >
            &times;
          </button>
        </div>
      )}

      {loadingEvents ? (
        <div className="loading-box">
          <span className="spinner" aria-hidden="true" />
          <span>Loading available events...</span>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <h3>No events available for registration</h3>
          <p>Create at least one campus event before registering students.</p>
          {onGoToEvents && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onGoToEvents}>
              Go to Manage Events
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="reg-studentName" className="form-label">
                Student Name <span className="required-star">*</span>
              </label>
              <input
                id="reg-studentName"
                name="studentName"
                type="text"
                className="form-input"
                placeholder="e.g., Aarav Sharma"
                value={formData.studentName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-rollNumber" className="form-label">
                Roll Number <span className="required-star">*</span>
              </label>
              <input
                id="reg-rollNumber"
                name="rollNumber"
                type="text"
                className="form-input"
                placeholder="e.g., 22CSE104"
                value={formData.rollNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-email" className="form-label">
                Email Address <span className="required-star">*</span>
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-input"
                placeholder="e.g., aarav@college.edu"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-department" className="form-label">
                Department <span className="required-star">*</span>
              </label>
              <input
                id="reg-department"
                name="department"
                type="text"
                className="form-input"
                placeholder="e.g., Computer Science"
                value={formData.department}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="reg-eventId" className="form-label">
                Select Event <span className="required-star">*</span>
              </label>
              <select
                id="reg-eventId"
                name="eventId"
                className="form-select"
                value={formData.eventId}
                onChange={handleChange}
                required
              >
                <option value="">-- Choose an available event --</option>
                {events.map((event) => {
                  const isFull = (event.registeredCount || 0) >= event.maxParticipants;
                  const seatsLeft = Math.max(
                    0,
                    event.maxParticipants - (event.registeredCount || 0)
                  );
                  return (
                    <option key={event._id} value={event._id} disabled={isFull}>
                      {event.title} ({event.category} &bull; {formatDate(event.eventDate)}) &mdash;{' '}
                      {isFull ? 'FULL' : `${seatsLeft} seats left`}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {selectedEvent && (
            <div
              className="mini-item"
              style={{ marginTop: '1rem', marginBottom: '1rem', alignItems: 'flex-start' }}
            >
              <div>
                <div className="mini-item-title">{selectedEvent.title}</div>
                <div className="mini-item-sub">
                  {selectedEvent.category} &bull; {selectedEvent.venue} &bull;{' '}
                  {formatDate(selectedEvent.eventDate)}
                </div>
              </div>
              <span className="badge badge-open">
                {selectedEvent.registeredCount || 0} / {selectedEvent.maxParticipants} filled
              </span>
            </div>
          )}

          <div style={{ marginTop: '1.15rem' }}>
            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? 'Submitting Registration...' : 'Register Student'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

export default RegistrationForm;
