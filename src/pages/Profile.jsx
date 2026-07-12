import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { usersApi, postsApi } from '../api/axios';

const PLACEHOLDER = 'https://via.placeholder.com/150';

export default function Profile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef(null);
  const isOwner = profile && profile.id === parseInt(id);

  useEffect(() => {
    loadProfile();
    loadUserPosts();
  }, [id]);

  const loadProfile = async () => {
    try {
      const res = await usersApi.getUser(id);
      setProfile(res.data);
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  };

  const loadUserPosts = async () => {
    try {
      const res = await postsApi.getPosts();
      const filtered = (res.data.results || res.data).filter((p) => p.author.id === parseInt(id));
      setUserPosts(filtered);
    } catch (err) {
      console.error('Failed to load posts', err);
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setUploading(true);
    setUploadError('');
    try {
      const fd = new FormData();
      fd.append('profile_picture', file);
      const res = await usersApi.updateProfile(profile.id, fd);
      setProfile(res.data);
    } catch (err) {
      console.error('Failed to update profile picture', err);
      const detail = err.response?.data?.profile_picture?.[0] || err.response?.data?.detail || 'Failed to update profile picture.';
      setUploadError(typeof detail === 'string' ? detail : 'Failed to update profile picture.');
    } finally {
      setUploading(false);
    }
  };

  if (!profile) return <div className="loading">Loading profile...</div>;

  return (
    <div className="profile-page">
      <div className="profile-cover" />
      <div className="profile-info">
        <div className={`profile-avatar-wrap ${profile.is_online ? 'online' : ''}`}>
          <img src={profile.profile_picture || PLACEHOLDER} alt="avatar" className="profile-avatar-large" />
          {isOwner && (
            <button className="profile-avatar-edit" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? '...' : '📷'}
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePictureUpload}
            hidden
          />
        </div>
        <h2 className="profile-name">{profile.username}</h2>
        <p className="profile-bio">{profile.bio || 'No bio yet.'}</p>
        {uploadError && <p className="auth-error" style={{ marginTop: '0.5rem' }}>{uploadError}</p>}
      </div>
      <div className="profile-posts">
        <h3>Posts</h3>
        {userPosts.length === 0 ? (
          <div className="empty-state"><p>No posts yet.</p></div>
        ) : (
          userPosts.map((post) => (
            <div key={post.id} className="post-card">
              <p>{post.content}</p>
              <span className="post-time">{new Date(post.created_at).toLocaleDateString()}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
