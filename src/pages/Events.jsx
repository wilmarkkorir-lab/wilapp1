import { useState, useEffect } from 'react';
import { eventsApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [form, setForm] = useState({ title: '', description: '', location: '', start_date: '', end_date: '', is_online: false, online_url: '', privacy: 'public' });

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const res = await eventsApi.getEvents();
      setEvents(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await eventsApi.createEvent(form);
      setForm({ title: '', description: '', location: '', start_date: '', end_date: '', is_online: false, online_url: '', privacy: 'public' });
      setShowCreate(false);
      loadEvents();
    } catch (err) {
      console.error('Failed to create event', err);
    }
  };

  const handleAttend = async (eventId, status) => {
    try {
      if (status === 'going') await eventsApi.attendEvent(eventId);
      else if (status === 'declined') await eventsApi.declineEvent(eventId);
      else await eventsApi.maybeEvent(eventId);
      loadEvents();
    } catch (err) {
      console.error('Failed to update attendance', err);
    }
  };

  if (loading) return <div className="loading">Loading events...</div>;

  return (
    <div className="events-page">
      <div className="events-header">
        <h2>Events</h2>
        <button className="new-event-btn" onClick={() => setShowCreate(true)}>
          + Create Event
        </button>
      </div>

      <div className="events-grid">
        {events.length === 0 ? (
          <div className="empty-state">
            <p>No events yet.</p>
            <p>Create or discover events to get started!</p>
          </div>
        ) : (
          events.map((event) => (
            <div key={event.id} className="event-card">
              <div className="event-cover">
                <img
                  src={event.cover_image || 'https://via.placeholder.com/400x200?text=Event'}
                  alt=""
                />
              </div>
              <div className="event-info">
                <h3>{event.title}</h3>
                <p>{event.description}</p>
                <span className="event-date">{new Date(event.start_date).toLocaleString()}</span>
                <span className="event-location">{event.location}</span>
                <span className="event-privacy">{event.privacy}</span>
                <div className="event-actions">
                  <button className="going-btn" onClick={() => handleAttend(event.id, 'going')}>
                    Going
                  </button>
                  <button className="maybe-btn" onClick={() => handleAttend(event.id, 'interested')}>
                    Interested
                  </button>
                  <button className="decline-btn" onClick={() => handleAttend(event.id, 'declined')}>
                    Can't Go
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Create Event</h3>
            <form onSubmit={handleCreate}>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Event title"
                required
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description"
                rows={3}
              />
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Location"
              />
              <label>
                <input
                  type="checkbox"
                  checked={form.is_online}
                  onChange={(e) => setForm({ ...form, is_online: e.target.checked })}
                />
                Online Event
              </label>
              {form.is_online && (
                <input
                  type="url"
                  value={form.online_url}
                  onChange={(e) => setForm({ ...form, online_url: e.target.value })}
                  placeholder="Online URL"
                />
              )}
              <input
                type="datetime-local"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                required
              />
              <input
                type="datetime-local"
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                required
              />
              <select
                value={form.privacy}
                onChange={(e) => setForm({ ...form, privacy: e.target.value })}
              >
                <option value="public">Public</option>
                <option value="friends">Friends</option>
                <option value="private">Private</option>
              </select>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
