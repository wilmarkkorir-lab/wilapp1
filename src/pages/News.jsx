import { useState, useEffect } from 'react';
import { newsApi } from '../api/axios';

export default function News() {
  const [articles, setArticles] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNews = async (q = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await newsApi.getNews(q ? { q, limit: 30 } : { limit: 30 });
      setArticles(res.data.results || []);
    } catch (err) {
      setError('Failed to load news. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNews();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadNews(query.trim());
  };

  return (
    <div className="news-page">
      <div className="news-header">
        <h2>News</h2>
        <form className="news-search" onSubmit={handleSearch}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the news..."
          />
          <button type="submit">Search</button>
        </form>
      </div>

      {loading && <div className="loading">Loading news...</div>}
      {error && <div className="auth-error">{error}</div>}

      <div className="news-grid">
        {!loading && !error && articles.length === 0 && (
          <div className="empty-state">
            <p>No news found.</p>
          </div>
        )}
        {articles.map((a, i) => (
          <a
            key={i}
            className="news-card"
            href={a.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {a.image && <img className="news-image" src={a.image} alt="" />}
            <div className="news-card-body">
              <h3 className="news-title">{a.title}</h3>
              {a.description && <p className="news-desc">{a.description}</p>}
              <div className="news-meta">
                <span className="news-source">{a.source}</span>
                {a.published_at && (
                  <span className="news-date">
                    {new Date(a.published_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
