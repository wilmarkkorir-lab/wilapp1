import { useState, useEffect } from 'react';
import { pagesApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Pages() {
  const [pages, setPages] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', description: '', category: '', website: '', phone: '' });

  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = async () => {
    try {
      const res = await pagesApi.getPages();
      setPages(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load pages', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await pagesApi.createPage(form);
      setForm({ name: '', description: '', category: '', website: '', phone: '' });
      setShowCreate(false);
      loadPages();
    } catch (err) {
      console.error('Failed to create page', err);
    }
  };

  const handleFollow = async (pageId) => {
    try {
      await pagesApi.followPage(pageId);
      loadPages();
    } catch (err) {
      console.error('Failed to follow page', err);
    }
  };

  const handleUnfollow = async (pageId) => {
    try {
      await pagesApi.unfollowPage(pageId);
      loadPages();
    } catch (err) {
      console.error('Failed to unfollow page', err);
    }
  };

  if (loading) return <div className="loading">Loading pages...</div>;

  return (
    <div className="pages-page">
      <div className="pages-header">
        <h2>Pages</h2>
        <button className="new-page-btn" onClick={() => setShowCreate(true)}>
          + Create Page
        </button>
      </div>

      <div className="pages-grid">
        {pages.length === 0 ? (
          <div className="empty-state">
            <p>No pages yet.</p>
            <p>Create or follow a page to get started!</p>
          </div>
        ) : (
          pages.map((page) => (
            <div key={page.id} className="page-card">
              <div className="page-cover">
                <img
                  src={page.cover_photo || 'https://via.placeholder.com/400x200?text=Page'}
                  alt=""
                />
              </div>
              <div className="page-info">
                <h3>{page.name}</h3>
                <p>{page.description}</p>
                <span className="page-category">{page.category}</span>
                <div className="page-actions">
                  <button className="follow-btn" onClick={() => handleFollow(page.id)}>
                    Follow
                  </button>
                  <button className="unfollow-btn" onClick={() => handleUnfollow(page.id)}>
                    Unfollow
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
            <h3>Create Page</h3>
            <form onSubmit={handleCreate}>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Page name"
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
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Category"
              />
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="Website"
              />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Phone"
              />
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
