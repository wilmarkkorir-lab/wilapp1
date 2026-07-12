import { useState, useEffect } from 'react';
import { chatsApi, usersApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Chats() {
  const [conversations, setConversations] = useState([]);
  const [users, setUsers] = useState([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadConversations();
    loadUsers();
  }, []);

  const loadConversations = async () => {
    try {
      const res = await chatsApi.getConversations();
      setConversations(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load conversations', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await usersApi.getUsers();
      setUsers(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load users', err);
    }
  };

  const handleStartConversation = async (userId) => {
    try {
      const res = await chatsApi.startConversation(userId);
      setConversations((prev) => [res.data, ...prev]);
      setShowNewChat(false);
    } catch (err) {
      console.error('Failed to start conversation', err);
    }
  };

  const getOtherParticipant = (conv) => {
    const others = conv.participants?.filter((p) => p.id !== user?.id) || conv.participants?.filter((p) => p !== user?.id);
    return others[0] || null;
  };

  if (loading) return <div className="loading">Loading chats...</div>;

  return (
    <div className="chats-page">
      <div className="chats-header">
        <h2>Messages</h2>
        <button className="new-chat-btn" onClick={() => setShowNewChat(true)}>
          + New Message
        </button>
      </div>

      <div className="chats-list">
        {conversations.length === 0 ? (
          <div className="empty-state">
            <p>No conversations yet.</p>
            <p>Start a new conversation with a friend!</p>
          </div>
        ) : (
          conversations.map((conv) => {
            const other = getOtherParticipant(conv);
            const last = conv.last_message;
            return (
              <a
                key={conv.id}
                href={`/chats/${conv.id}`}
                className="chat-item"
              >
                <img
                  src={other?.profile_picture || 'https://via.placeholder.com/48'}
                  className="chat-avatar"
                  alt=""
                />
                <div className="chat-info">
                  <div className="chat-name">{other?.username || other || 'User'}</div>
                  <div className="chat-preview">
                    {last ? last.content || 'Attachment' : 'No messages yet'}
                  </div>
                </div>
                {conv.unread_count > 0 && (
                  <span className="chat-badge">{conv.unread_count}</span>
                )}
              </a>
            );
          })
        )}
      </div>

      {showNewChat && (
        <div className="modal-overlay" onClick={() => setShowNewChat(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>New Message</h3>
            <div className="user-list">
              {users
                .filter((u) => u.id !== user?.id)
                .map((u) => (
                  <div
                    key={u.id}
                    className="user-list-item"
                    onClick={() => handleStartConversation(u.id)}
                  >
                    <img
                      src={u.profile_picture || 'https://via.placeholder.com/36'}
                      className="nav-avatar"
                      alt=""
                    />
                    <span>{u.username}</span>
                  </div>
                ))}
            </div>
            <div className="modal-actions">
              <button type="button" onClick={() => setShowNewChat(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
