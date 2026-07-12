import { useState, useEffect } from 'react';
import { storiesApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Stories() {
  const [stories, setStories] = useState([]);
  const [myStories, setMyStories] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [form, setForm] = useState({ content: '', background_color: '' });

  useEffect(() => {
    loadStories();
    loadMyStories();
  }, []);

  const loadStories = async () => {
    try {
      const res = await storiesApi.getStories();
      setStories(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load stories', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMyStories = async () => {
    try {
      const res = await storiesApi.myStories();
      setMyStories(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load my stories', err);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) return;
    try {
      await storiesApi.createStory(form);
      setForm({ content: '', background_color: '' });
      setShowCreate(false);
      loadStories();
      loadMyStories();
    } catch (err) {
      console.error('Failed to create story', err);
    }
  };

  const handleView = async (storyId) => {
    try {
      await storiesApi.viewStory(storyId);
    } catch (err) {
      console.error('Failed to view story', err);
    }
  };

  if (loading) return <div className="loading">Loading stories...</div>;

  return (
    <div className="stories-page">
      <div className="stories-header">
        <h2>Stories</h2>
        <button className="new-story-btn" onClick={() => setShowCreate(true)}>
          + Create Story
        </button>
      </div>

      <div className="stories-grid">
        {stories.length === 0 ? (
          <div className="empty-state">
            <p>No stories yet.</p>
          </div>
        ) : (
          stories.map((story) => (
            <div
              key={story.id}
              className="story-card"
              style={{ backgroundColor: story.background_color || '#f0f2f5' }}
              onClick={() => handleView(story.id)}
            >
              <div className="story-header">
                <img
                  src={story.author?.profile_picture || 'https://via.placeholder.com/36'}
                  className="story-avatar"
                  alt=""
                />
                <span className="story-author">{story.author?.username || story.author}</span>
              </div>
              <p className="story-content">{story.content}</p>
              <span className="story-time">{new Date(story.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              {story.is_viewed && <span className="story-viewed-badge">Viewed</span>}
            </div>
          ))
        )}
      </div>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Create Story</h3>
            <form onSubmit={handleCreate}>
              <input
                type="text"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="What's on your mind?"
                autoFocus
              />
              <input
                type="text"
                value={form.background_color}
                onChange={(e) => setForm({ ...form, background_color: e.target.value })}
                placeholder="Background color (e.g. #1877f2)"
              />
              <div className="modal-actions">
                <button type="button" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit">Post</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
