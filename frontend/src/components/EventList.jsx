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

function EventList({ events, loading, deletingId, onDeleteEvent, hasFilters, onClearFilters }) {
  if (loading) {
    return (
      <div className="loading-box">
        <span className="spinner" aria-hidden="true" />
        <span>Loading campus events...</span>
      </div>
    );
  }

  if (!events.length) {
    return (
      <div className="empty-state">
        <h3>{hasFilters ? 'No matching events found' : 'No events created yet'}</h3>
        <p>
          {hasFilters
            ? 'Try adjusting your search title or category filter.'
            : 'Use the Add Event form to publish your first campus event.'}
        </p>
        {hasFilters && onClearFilters && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearFilters}>
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="event-list">
      {events.map((event) => {
        const registered = event.registeredCount || 0;
        const max = event.maxParticipants || 0;
        const fillPercent = max > 0 ? Math.min(100, Math.round((registered / max) * 100)) : 0;
        const isFull = max > 0 && registered >= max;

        return (
          <article key={event._id} className="event-card">
            <div className="event-card-top">
              <div>
                <h3 className="event-title">{event.title}</h3>
                <div className="event-badges">
                  <span className={`badge ${getCategoryBadgeClass(event.category)}`}>
                    {event.category}
                  </span>
                  <span className={`badge ${isFull ? 'badge-full' : 'badge-open'}`}>
                    {isFull ? 'Full' : `${Math.max(0, max - registered)} seats left`}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-danger-outline"
                disabled={deletingId === event._id}
                onClick={() => onDeleteEvent(event)}
              >
                {deletingId === event._id ? 'Deleting...' : 'Delete'}
              </button>
            </div>

            <p className="event-desc">{event.description}</p>

            <div className="event-meta">
              <span>
                <strong>Date:</strong> {formatDate(event.eventDate)}
              </span>
              <span>
                <strong>Venue:</strong> {event.venue}
              </span>
              <span>
                <strong>Registered:</strong> {registered} / {max}
              </span>
            </div>

            <div className="capacity-bar" aria-label={`Capacity ${fillPercent}% filled`}>
              <div
                className={`capacity-fill ${isFull ? 'full' : ''}`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default EventList;
