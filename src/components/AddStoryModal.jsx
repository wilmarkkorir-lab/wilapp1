import { useState } from 'react';
import { storiesApi } from '../api/axios';

export default function AddStoryModal({ onClose, onCreated }) {
  const [content, setContent] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#1877f2');
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [audio, setAudio] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !image && !video && !audio) return;
    setSubmitting(true);
    setError('');
    try {
      const fd = new FormData();
      if (content.trim()) fd.append('content', content.trim());
      if (backgroundColor) fd.append('background_color', backgroundColor);
      if (image) fd.append('image', image);
      if (video) fd.append('video', video);
      if (audio) fd.append('audio', audio);
      await storiesApi.createStory(fd);
      setContent('');
      setImage(null);
      setVideo(null);
      setAudio(null);
      setImagePreview(null);
      onClose();
      if (onCreated) onCreated();
    } catch (err) {
      console.error('Failed to create story', err);
      const data = err.response?.data;
      let detail = 'Failed to create story. Check your connection.';
      if (data) {
        detail = data.detail || data.image?.[0] || data.video?.[0] || data.audio?.[0] || data.content?.[0] || data.non_field_errors?.[0];
        if (!detail && typeof data === 'object') {
          const keys = Object.keys(data);
          if (keys.length) {
            detail = data[keys[0]]?.[0] || data[keys[0]];
          }
        }
        if (!detail && typeof data === 'string') detail = data;
      }
      setError(typeof detail === 'string' ? detail : 'Failed to create story. Check your connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content story-modal" onClick={(e) => e.stopPropagation()}>
        <div className="story-modal-header">
          <h3>Create Story</h3>
          <button type="button" className="modal-close-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <textarea
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
          />

          {imagePreview && (
            <div className="media-preview">
              <img src={imagePreview} alt="Preview" />
              <button type="button" className="media-remove" onClick={() => { setImage(null); setImagePreview(null); }}>✕</button>
            </div>
          )}

          {video && (
            <div className="media-preview video-preview">
              <video src={URL.createObjectURL(video)} />
              <button type="button" className="media-remove" onClick={() => setVideo(null)}>✕</button>
            </div>
          )}

          <div className="story-actions">
            <label className="story-color-label">Background color</label>
            <div className="story-color-row">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
              />
              <span className="color-hex">{backgroundColor}</span>
            </div>

            <div className="story-upload-row">
              <label className="story-upload-btn">
                🖼️ Image
                <input type="file" accept="image/*" onChange={handleImageChange} hidden />
              </label>
              <label className="story-upload-btn">
                🎬 Video
                <input type="file" accept="video/*" onChange={(e) => setVideo(e.target.files[0])} hidden />
              </label>
              <label className="story-upload-btn">
                🎵 Song
                <input type="file" accept="audio/*" onChange={(e) => setAudio(e.target.files[0])} hidden />
              </label>
            </div>

            {audio && <div className="story-audio-info">🎵 {audio.name}</div>}
          </div>

          {error && <p className="auth-error">{error}</p>}
          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" disabled={submitting || (!content.trim() && !image && !video && !audio)}>
              {submitting ? 'Sharing...' : 'Share'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
