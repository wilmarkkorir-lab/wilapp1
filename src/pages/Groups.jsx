import { useState, useEffect } from 'react';
import { groupsApi, usersApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', description: '', privacy: 'public' });

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const res = await groupsApi.getGroups();
      setGroups(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load groups', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await groupsApi.createGroup(form);
      setForm({ name: '', description: '', privacy: 'public' });
      setShowCreate(false);
      loadGroups();
    } catch (err) {
      console.error('Failed to create group', err);
    }
  };

  const handleJoin = async (groupId) => {
    try {
      await groupsApi.joinGroup(groupId);
      loadGroups();
    } catch (err) {
      console.error('Failed to join group', err);
    }
  };

  const handleLeave = async (groupId) => {
    try {
      await groupsApi.leaveGroup(groupId);
      loadGroups();
    } catch (err) {
      console.error('Failed to leave group', err);
    }
  };

  if (loading) return <div className="loading">Loading groups...</div>;

  return (
    <div className="groups-page">
      <div className="groups-header">
        <h2>Groups</h2>
        <button className="new-group-btn" onClick={() => setShowCreate(true)}>
          + Create Group
        </button>
      </div>

      <div className="groups-grid">
        {groups.length === 0 ? (
          <div className="empty-state">
            <p>No groups yet.</p>
            <p>Create or join a group to get started!</p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.id} className="group-card">
              <div className="group-cover">
                <img
                  src={group.cover_photo || 'https://via.placeholder.com/400x200?text=Group'}
                  alt=""
                />
              </div>
              <div className="group-info">
                <h3>{group.name}</h3>
                <p>{group.description}</p>
                <span className="group-privacy">{group.privacy}</span>
                <div className="group-actions">
                  <button
                    className="join-btn"
                    onClick={() => handleJoin(group.id)}
                  >
                    Join
                  </button>
                  <button
                    className="leave-btn"
                    onClick={() => handleLeave(group.id)}
                  >
                    Leave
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
            <h3>Create Group</h3>
            <form onSubmit={handleCreate}>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Group name"
                required
              />
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description"
                rows={3}
              />
              <select
                value={form.privacy}
                onChange={(e) => setForm({ ...form, privacy: e.target.value })}
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
                <option value="secret">Secret</option>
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
