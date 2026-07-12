import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postsApi, usersApi, eventsApi, groupsApi } from '../api/axios';

const PLACEHOLDER = 'https://via.placeholder.com/36';

export default function Explore() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      postsApi.getPosts().catch(() => ({ data: [] })),
      usersApi.getUsers().catch(() => ({ data: [] })),
      eventsApi.getEvents().catch(() => ({ data: [] })),
      groupsApi.getGroups().catch(() => ({ data: [] })),
    ]).then(([p, u, e, g]) => {
      const norm = (d) => (Array.isArray(d) ? d : (d.results || []));
      setPosts(norm(p.data).slice(0, 5));
      setUsers(norm(u.data).slice(0, 6));
      setEvents(norm(e.data).slice(0, 5));
      setGroups(norm(g.data).slice(0, 5));
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Discovering WilApp...</div>;

  return (
    <div className="explore-page">
      <h2 className="explore-title">Explore WilApp</h2>

      <div className="explore-grid">
        <section className="explore-main">
          <div className="sidebar-section">
            <h3 className="sidebar-title">🔥 Trending Posts</h3>
            {posts.length === 0 ? (
              <div className="empty-state"><p>No posts yet.</p></div>
            ) : (
              posts.map((p) => (
                <div key={p.id} className="explore-post">
                  <div className="explore-post-author">@{p.author?.username || p.author}</div>
                  <p className="explore-post-content">{p.content}</p>
                  {p.image && <img className="explore-post-image" src={p.image} alt="" />}
                </div>
              ))
            )}
          </div>
        </section>

        <aside className="explore-side">
          <div className="sidebar-section">
            <h3 className="sidebar-title">👤 Suggested People</h3>
            <div className="suggest-list">
              {users.map((u) => (
                <Link key={u.id} className="suggest-item" to={`/profile/${u.id}`}>
                  <div className={`suggest-avatar-wrap ${u.is_online ? 'online' : ''}`}>
                    <img
                      src={u.profile_picture || PLACEHOLDER}
                      className="suggest-avatar"
                      alt=""
                    />
                  </div>
                  <span>{u.username}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">📅 Upcoming Events</h3>
            {events.length === 0 ? (
              <div className="empty-state"><p>No events.</p></div>
            ) : (
              events.map((e) => (
                <div key={e.id} className="explore-event">
                  <div className="explore-event-title">{e.title}</div>
                  <span className="explore-event-location">{e.location || 'Online'}</span>
                </div>
              ))
            )}
          </div>

          <div className="sidebar-section">
            <h3 className="sidebar-title">👥 Popular Groups</h3>
            {groups.length === 0 ? (
              <div className="empty-state"><p>No groups.</p></div>
            ) : (
              groups.map((g) => (
                <div key={g.id} className="explore-group">
                  <div className="explore-group-name">{g.name}</div>
                  <span className="explore-group-privacy">{g.privacy}</span>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
