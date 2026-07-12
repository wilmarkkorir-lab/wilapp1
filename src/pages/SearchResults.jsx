import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchApi } from '../api/axios';

const PLACEHOLDER = 'https://via.placeholder.com/36';

export default function SearchResults() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!q) {
      setLoading(false);
      return;
    }
    setLoading(true);
    searchApi
      .globalSearch(q)
      .then((res) => setResults(res.data))
      .catch(() => setResults(null))
      .finally(() => setLoading(false));
  }, [q]);

  if (loading) return <div className="loading">Searching WilApp...</div>;

  const sections = [
    { key: 'users', label: '👤 People' },
    { key: 'posts', label: '📝 Posts' },
    { key: 'groups', label: '👥 Groups' },
    { key: 'events', label: '📅 Events' },
    { key: 'listings', label: '🛒 Marketplace' },
    { key: 'pages', label: '🏢 Pages' },
  ];

  const total = results
    ? Object.values(results).reduce((sum, v) => sum + (v?.length || 0), 0)
    : 0;

  return (
    <div className="search-page">
      <h2 className="search-title">Results for &quot;{q}&quot;</h2>

      {!results && <div className="auth-error">Search failed. Please try again.</div>}

      {results && total === 0 && (
        <div className="empty-state">
          <p>No matches found across WilApp for &quot;{q}&quot;.</p>
        </div>
      )}

      {results &&
        sections.map((sec) => {
          const items = results[sec.key] || [];
          if (!items.length) return null;
          return (
            <section key={sec.key} className="search-section">
              <h3 className="search-section-title">{sec.label}</h3>
              <div className="search-results-list">
                {items.map((item) => (
                  <SearchRow key={item.id} type={sec.key} item={item} />
                ))}
              </div>
            </section>
          );
        })}
    </div>
  );
}

function SearchRow({ type, item }) {
  if (type === 'users') {
    return (
      <Link className="search-row" to={`/profile/${item.id}`}>
        <img src={item.profile_picture || PLACEHOLDER} className="search-avatar" alt="" />
        <span className="search-name">{item.username}</span>
      </Link>
    );
  }
  if (type === 'posts') {
    return (
      <div className="search-row">
        <span className="search-tag">@{item.author}</span>
        <span className="search-text">{item.content}</span>
      </div>
    );
  }
  if (type === 'groups') {
    return (
      <Link className="search-row" to="/groups">
        <span className="search-name">{item.name}</span>
        <span className="search-sub">{item.description}</span>
      </Link>
    );
  }
  if (type === 'events') {
    return (
      <div className="search-row">
        <span className="search-name">{item.title}</span>
        <span className="search-sub">{item.location}</span>
      </div>
    );
  }
  if (type === 'listings') {
    return (
      <div className="search-row">
        <span className="search-name">{item.title}</span>
        <span className="search-sub">${item.price}</span>
      </div>
    );
  }
  if (type === 'pages') {
    return (
      <div className="search-row">
        <span className="search-name">{item.name}</span>
        <span className="search-sub">{item.category}</span>
      </div>
    );
  }
  return null;
}
