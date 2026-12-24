import { useCallback, useEffect, useState } from 'react';
import EventForm from '../components/EventForm';
import EventList from '../components/EventList';
import { deleteEvent, getEvents } from '../services/event.service';

const FILTER_CATEGORIES = ['All', 'Workshop', 'Seminar', 'Hackathon', 'Competition'];

function Events() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchEvents = useCallback(async (searchQuery = '', category = 'All') => {
    try {
      setLoading(true);
      const data = await getEvents(searchQuery, category);
      setEvents(data);
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Failed to load events.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents(search, categoryFilter);
    }, 250);

    return () => clearTimeout(timer);
  }, [search, categoryFilter, fetchEvents]);

  const handleEventCreated = () => {
    fetchEvents(search, categoryFilter);
  };

  const handleDeleteEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.title}"? Associated registrations will also be removed.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(event._id);
      setFeedback(null);
      await deleteEvent(event._id);
      setFeedback({
        type: 'success',
        message: `Event "${event.title}" deleted successfully.`,
      });
      await fetchEvents(search, categoryFilter);
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Failed to delete event.' });
    } finally {
      setDeletingId(null);
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategoryFilter('All');
  };

  const hasFilters = Boolean(search.trim()) || categoryFilter !== 'All';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Manage Events</h1>
          <p>Create, search, browse, and remove campus events.</p>
        </div>
      </div>

      <div className="events-layout">
        <EventForm onEventCreated={handleEventCreated} />

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Available Events ({events.length})</h2>
              <p className="card-subtitle">Search by title or filter by category</p>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fetchEvents(search, categoryFilter)}
            >
              Refresh
            </button>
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

          <div className="toolbar">
            <input
              type="search"
              className="form-input"
              placeholder="Search events by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search events by title"
            />

            <select
              className="form-select"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter events by category"
            >
              {FILTER_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category === 'All' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          <EventList
            events={events}
            loading={loading}
            deletingId={deletingId}
            onDeleteEvent={handleDeleteEvent}
            hasFilters={hasFilters}
            onClearFilters={handleClearFilters}
          />
        </section>
      </div>
    </div>
  );
}

export default Events;
