import { useState } from 'react';
import { createEvent } from '../services/event.service';

const CATEGORIES = ['Workshop', 'Seminar', 'Hackathon', 'Competition'];

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Workshop',  
  venue: '',
  eventDate: '',
  maxParticipants: '',
};

function EventForm({ onEventCreated }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.venue.trim() ||
      !formData.eventDate ||
      !formData.maxParticipants
    ) {
      setFeedback({ type: 'error', message: 'Please fill in all mandatory event fields.' });
      return;
    }

    const maxCount = Number(formData.maxParticipants);
    if (!Number.isInteger(maxCount) || maxCount < 1) {
      setFeedback({
        type: 'error',
        message: 'Maximum participants must be a whole number of at least 1.',
      });
      return;
    }

    try {
      setSubmitting(true);
      const created = await createEvent({
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        venue: formData.venue.trim(),
        eventDate: formData.eventDate,
        maxParticipants: maxCount,
      });
      setFormData(INITIAL_FORM);
      setFeedback({
        type: 'success',
        message: `Event "${created.title}" added successfully.`,
      });
      if (onEventCreated) {
        onEventCreated(created);
      }
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Failed to add event.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h2 className="card-title">Add New Event</h2>
          <p className="card-subtitle">Publish a campus event for student registration.</p>
        </div>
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

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="event-title" className="form-label">
            Event Title <span className="required-star">*</span>
          </label>
          <input
            id="event-title"
            name="title"
            type="text"
            className="form-input"
            placeholder="e.g., Full Stack Bootcamp"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="event-description" className="form-label">
            Description <span className="required-star">*</span>
          </label>
          <textarea
            id="event-description"
            name="description"
            className="form-textarea"
            placeholder="Brief details about the agenda, prerequisites, or prizes..."
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="event-category" className="form-label">
              Category <span className="required-star">*</span>
            </label>
            <select
              id="event-category"
              name="category"
              className="form-select"
              value={formData.category}
              onChange={handleChange}
              required
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="event-max" className="form-label">
              Max Participants <span className="required-star">*</span>
            </label>
            <input
              id="event-max"
              name="maxParticipants"
              type="number"
              min="1"
              step="1"
              className="form-input"
              placeholder="e.g., 100"
              value={formData.maxParticipants}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '0.9rem' }}>
          <label htmlFor="event-venue" className="form-label">
            Venue <span className="required-star">*</span>
          </label>
          <input
            id="event-venue"
            name="venue"
            type="text"
            className="form-input"
            placeholder="e.g., Main Auditorium, Block A"
            value={formData.venue}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="event-date" className="form-label">
            Event Date <span className="required-star">*</span>
          </label>
          <input
            id="event-date"
            name="eventDate"
            type="date"
            className="form-input"
            value={formData.eventDate}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
          {submitting ? 'Adding Event...' : 'Add Event'}
        </button>
      </form>
    </section>
  );
}

export default EventForm;
