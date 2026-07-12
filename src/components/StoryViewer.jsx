import { useState, useEffect, useRef } from 'react';
import { storiesApi } from '../api/axios';

const PLACEHOLDER = 'https://via.placeholder.com/36';
const STORY_DURATION = 6000;

export default function StoryViewer({ group, onClose }) {
  const stories = group.stories;
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef(null);
  const audioRef = useRef(null);
  const pausedRef = useRef(false);

  const current = stories[index];

  useEffect(() => {
    if (current) storiesApi.viewStory(current.id).catch(() => {});
  }, [current]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    setProgress(0);
    setPaused(false);
    pausedRef.current = false;
    const start = Date.now();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (current?.audio && !current?.image && !current?.video) {
      setPaused(true);
      pausedRef.current = true;
    }
    intervalRef.current = setInterval(() => {
      if (pausedRef.current) return;
      const p = Math.min(100, ((Date.now() - start) / STORY_DURATION) * 100);
      setProgress(p);
      if (p >= 100) next();
    }, 50);
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (current?.audio && audioRef.current && !paused) {
      audioRef.current.play().catch(() => {});
    }
  }, [current, paused]);

  const next = () => {
    if (index < stories.length - 1) setIndex(index + 1);
    else onClose();
  };
  const prev = () => {
    if (index > 0) setIndex(index - 1);
    else onClose();
  };

  if (!current) return null;

  return (
    <div className="story-viewer-overlay" onClick={onClose}>
      <div
        className="story-viewer"
        onClick={(e) => e.stopPropagation()}
        style={current.background_color ? { background: current.background_color } : undefined}
      >
        <div className="story-progress">
          {stories.map((s, i) => (
            <div key={s.id} className="story-progress-seg">
              <div
                className="story-progress-fill"
                style={{ width: i < index ? '100%' : i === index ? `${progress}%` : '0%' }}
              />
            </div>
          ))}
        </div>

        <div className="story-viewer-header">
          <img src={group.author.profile_picture || PLACEHOLDER} className="story-viewer-avatar" alt="" />
          <span className="story-viewer-author">{group.author.username}</span>
          <button className="story-viewer-close" onClick={onClose}>✕</button>
        </div>

        <div className="story-viewer-body" onClick={() => setPaused((p) => !p)}>
          {current.image && <img src={current.image} className="story-viewer-image" alt="" />}
          {current.video && !current.image && (
            <video className="story-viewer-image" src={current.video} autoPlay controls={false} onClick={(e) => e.stopPropagation()} />
          )}
          {current.audio && (
            <audio ref={audioRef} src={current.audio} onEnded={next} hidden />
          )}
          {current.content && <p className="story-viewer-content">{current.content}</p>}
          {paused && <div className="story-paused-badge">Paused</div>}
        </div>

        <button className="story-nav-prev" onClick={prev} aria-label="Previous">‹</button>
        <button className="story-nav-next" onClick={next} aria-label="Next">›</button>
      </div>
    </div>
  );
}
