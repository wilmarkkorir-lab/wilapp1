import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { postsApi, usersApi, newsApi, storiesApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useStoriesWebSocket } from '../hooks/useStoriesWebSocket';
import StoryViewer from '../components/StoryViewer';
import AddStoryModal from '../components/AddStoryModal';

const PLACEHOLDER = 'https://via.placeholder.com/36';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [postImage, setPostImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [stories, setStories] = useState([]);
  const [news, setNews] = useState([]);
  const [suggested, setSuggested] = useState([]);
  const [viewerGroup, setViewerGroup] = useState(null);
  const [showAddStory, setShowAddStory] = useState(false);
  const [postError, setPostError] = useState('');
  const [commentingPostId, setCommentingPostId] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [postComments, setPostComments] = useState({});
  const [commentErrors, setCommentErrors] = useState({});
  const [shareMessage, setShareMessage] = useState('');
  const { user } = useAuth();

  const loadPosts = async () => {
    try {
      const res = await postsApi.getPosts();
      setPosts(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load posts', err);
    }
  };

  const loadStories = async () => {
    try {
      const res = await storiesApi.getStories();
      setStories(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load stories', err);
    }
  };

  const loadNews = async () => {
    try {
      const res = await newsApi.getNews({ limit: 6 });
      setNews(res.data.results || []);
    } catch (err) {
      console.error('Failed to load news', err);
    }
  };

  const loadSuggested = async () => {
    try {
      const res = await usersApi.getUsers();
      const all = res.data.results || res.data;
      setSuggested(all.filter((u) => u.id !== user?.id).slice(0, 6));
    } catch (err) {
      console.error('Failed to load users', err);
    }
  };

  useEffect(() => {
    loadPosts();
    loadStories();
    loadNews();
    loadSuggested();
  }, []);

  // Live stories: refetch when another user posts a story.
  const handleStoryUpdate = useCallback(() => {
    loadStories();
  }, []);
  useStoriesWebSocket(handleStoryUpdate);

  const groups = {};
  stories.forEach((s) => {
    const key = s.author?.id;
    if (key == null) return;
    if (!groups[key]) groups[key] = { author: s.author, stories: [] };
    groups[key].stories.push(s);
  });
  const storyGroups = Object.values(groups);

  const handleCreatePost = async () => {
    if (!content.trim() || !postImage) return;
    setPostError('');
    try {
      const fd = new FormData();
      fd.append('content', content.trim());
      fd.append('image', postImage);
      await postsApi.createPost(fd);
      setContent('');
      setPostImage(null);
      setImagePreview(null);
      loadPosts();
    } catch (err) {
      console.error('Failed to create post', err);
      const data = err.response?.data;
      let detail = 'Failed to post. Check your connection.';
      if (data) {
        detail = data.detail || data.content?.[0] || data.image?.[0] || typeof data === 'string' ? data : JSON.stringify(data);
      }
      setPostError(typeof detail === 'string' ? detail : 'Failed to post. Check your connection.');
    }
  };

  const handleLike = async (postId) => {
    try {
      await postsApi.react(postId, 'like');
      loadPosts();
    } catch (err) {
      console.error('Failed to like post', err);
    }
  };

  const handleCommentToggle = async (postId) => {
    setCommentingPostId((prev) => {
      const next = prev === postId ? null : postId;
      if (next && next !== prev && !postComments[next]) {
        postsApi.getComments(next)
          .then((res) => setPostComments((p) => ({ ...p, [next]: res.data.results || res.data || [] })))
          .catch((err) => {
            console.error('Failed to load comments', err);
            setCommentErrors((p) => ({ ...p, [next]: 'Failed to load comments.' }));
          });
      }
      return next;
    });
  };

  const handleAddComment = async (postId) => {
    const text = commentText.trim();
    if (!text) return;
    setCommentErrors((prev) => ({ ...prev, [postId]: '' }));
    const payload = { content: text, post: postId };
    console.log('Comment payload', postId, payload);
    try {
      const res = await postsApi.createComment(postId, payload);
      console.log('Comment success', res.data);
      const created = res.data;
      setPostComments((prev) => {
        const list = prev[postId] ? [...prev[postId]] : [];
        list.push(created);
        return { ...prev, [postId]: list };
      });
      setCommentText('');
      loadPosts();
    } catch (err) {
      console.error('Failed to add comment', err);
      console.error('Status', err.response?.status);
      console.error('Response data', JSON.stringify(err.response?.data));
      const data = err.response?.data;
      if (data && typeof data === 'object') {
        const entries = [];
        for (const [k, v] of Object.entries(data)) {
          if (Array.isArray(v)) v.forEach((x) => entries.push(`${k}: ${x}`));
          else entries.push(`${k}: ${v}`);
        }
        setCommentErrors((prev) => ({ ...prev, [postId]: entries.join(' | ') || 'Failed to post comment.' }));
      } else {
        setCommentErrors((prev) => ({ ...prev, [postId]: typeof data === 'string' ? data : 'Failed to post comment.' }));
      }
    }
  };

  const handleShare = async (postId) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
      setShareMessage('Link copied to clipboard!');
      setTimeout(() => setShareMessage(''), 2000);
    } catch {
      setShareMessage('Share link ready.');
      setTimeout(() => setShareMessage(''), 2000);
    }
  };

  return (
    <div className="feed-layout">
      {/* Left Sidebar */}
      <div className="left-sidebar">
        <div className="sidebar-section profile-card">
          <img src={user?.profile_picture || PLACEHOLDER} className="profile-card-avatar" alt="" />
          <div className="profile-card-name">{user?.username}</div>
          <Link to={`/profile/${user?.id}`} className="profile-card-link">View Profile</Link>
        </div>
        <div className="sidebar-section">
          <div className="sidebar-title">Shortcuts</div>
          <Link className="sidebar-item" to="/news"><span>📰</span><span>News</span></Link>
          <Link className="sidebar-item" to="/explore"><span>🧭</span><span>Explore</span></Link>
          <Link className="sidebar-item" to="/marketplace"><span>🏪</span><span>Marketplace</span></Link>
          <Link className="sidebar-item" to="/groups"><span>👥</span><span>Groups</span></Link>
          <Link className="sidebar-item" to="/events"><span>📅</span><span>Events</span></Link>
          <Link className="sidebar-item" to="/pages"><span>🏢</span><span>Pages</span></Link>
        </div>
      </div>

      {/* Center Feed */}
      <div className="center-feed">
        {/* Stories */}
        <div className="stories-bar">
          <div className="story-tile story-add" onClick={() => setShowAddStory(true)}>
            <div className="story-tile-avatar-wrap">
              <img src={user?.profile_picture || PLACEHOLDER} className="story-tile-avatar" alt="" />
              <span className="story-add-plus">+</span>
            </div>
            <span className="story-tile-name">Your Story</span>
          </div>
          {storyGroups.map((g) => (
            <div key={g.author.id} className="story-tile" onClick={() => setViewerGroup(g)}>
              <div className={`story-tile-avatar-wrap with-ring ${g.author?.is_online ? 'online' : ''}`}>
                <img src={g.author.profile_picture || PLACEHOLDER} className="story-tile-avatar" alt="" />
              </div>
              <span className="story-tile-name">{g.author.username}</span>
            </div>
          ))}
        </div>

        {shareMessage && <div className="share-toast">{shareMessage}</div>}

        {/* Composer */}
        <div className="create-post">
          <div className="create-post-top">
            <img src={user?.profile_picture || PLACEHOLDER} className="create-avatar" alt="" />
            <textarea
              className="create-textarea"
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          {(imagePreview) && (
            <div className="post-media-preview">
              <div className="post-media-thumb">
                <img src={imagePreview} alt="Preview" />
                <button type="button" className="media-remove" onClick={() => { setPostImage(null); setImagePreview(null); }}>✕</button>
              </div>
            </div>
          )}

          <div className="create-post-requirement">
            A photo and a comment are required to post.
          </div>

          <div className="create-post-actions">
            <label className="create-upload-btn required-upload">
              🖼️ Add Photo (required)
              <input type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files[0];
                if (file) { setPostImage(file); setImagePreview(URL.createObjectURL(file)); }
              }} hidden />
            </label>
            <button
              type="button"
              className="post-submit-btn"
              disabled={!content.trim() || !postImage}
              onClick={handleCreatePost}
            >
              Post
            </button>
          </div>
          {postError && <p className="auth-error">{postError}</p>}
        </div>

        {/* Posts */}
        {posts.length === 0 && (
          <div className="empty-state"><p>No posts yet. Be the first to post!</p></div>
        )}
        {posts.map((post) => (
          <div key={post.id} className="post-card">
            <div className="post-header">
              <div className="post-author-info">
                <div className={`post-avatar-wrap ${post.author?.is_online ? 'online' : ''}`}>
                  <img src={post.author?.profile_picture || PLACEHOLDER} className="post-avatar" alt="" />
                </div>
                <div className="post-meta">
                  <Link to={`/profile/${post.author?.id}`} className="post-author-name">
                    {post.author?.username || post.author}
                  </Link>
                  <span className="post-time">{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <p className="post-content">{post.content}</p>
            {post.image && !post.video && (
              <div className="post-media">
                <img src={post.image} alt="Post image" />
              </div>
            )}
            {post.video && (
              <div className="post-media">
                <video src={post.video} controls />
              </div>
            )}
            <div className="post-stats">
              <span>{post.likes_count} likes</span>
              <span>{post.comments_count} comments</span>
            </div>
            <div className="post-actions">
              <button
                className={`post-action-btn ${post.is_liked ? 'liked' : ''}`}
                onClick={() => handleLike(post.id)}
              >
                👍 Like
              </button>
              <button
                className={`post-action-btn ${commentingPostId === post.id ? 'active' : ''}`}
                onClick={() => handleCommentToggle(post.id)}
              >
                💬 Comment
              </button>
              <button className="post-action-btn" onClick={() => handleShare(post.id)}>
                ↗️ Share
              </button>
            </div>

            {commentingPostId === post.id && (
              <div className="post-comments">
                {commentErrors[post.id] && (
                  <p className="auth-error">{commentErrors[post.id]}</p>
                )}
                <div className="comments-list">
                  {(postComments[post.id] || []).length === 0 && (
                    <p className="comments-empty">No comments yet. Be the first!</p>
                  )}
                  {(postComments[post.id] || []).map((c) => (
                    <div key={c.id} className="comment-item">
                      <Link to={`/profile/${c.author?.id}`} className="comment-author">
                        {c.author?.username || c.author}
                      </Link>
                      <span className="comment-text">{c.content}</span>
                    </div>
                  ))}
                </div>
                <div className="comment-input-row">
                  <input
                    type="text"
                    className="comment-input"
                    placeholder="Write a comment..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddComment(post.id); }}
                  />
                  <button className="comment-submit" onClick={() => handleAddComment(post.id)}>Post</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Right Sidebar */}
      <div className="right-sidebar">
        <div className="sidebar-section news-widget">
          <div className="news-widget-head">
            <h3 className="sidebar-title">📰 Top News</h3>
            <button className="news-refresh" onClick={loadNews} title="Refresh news">↻</button>
          </div>
          {news.length === 0 ? (
            <div className="empty-state"><p>No news right now.</p></div>
          ) : (
            news.map((n, i) => (
              <a
                key={i}
                className="news-widget-item"
                href={n.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="news-widget-title">{n.title}</span>
                <span className="news-widget-source">{n.source}</span>
              </a>
            ))
          )}
          <Link to="/news" className="news-widget-all">See all news →</Link>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-title">Suggested People</div>
          <div className="suggest-list">
            {suggested.map((u) => (
              <Link key={u.id} className="suggest-item" to={`/profile/${u.id}`}>
                <div className={`suggest-avatar-wrap ${u.is_online ? 'online' : ''}`}>
                  <img src={u.profile_picture || PLACEHOLDER} className="suggest-avatar" alt="" />
                </div>
                <span>{u.username}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {viewerGroup && <StoryViewer group={viewerGroup} onClose={() => setViewerGroup(null)} />}
      {showAddStory && (
        <AddStoryModal onClose={() => setShowAddStory(false)} onCreated={loadStories} />
      )}
    </div>
  );
}
