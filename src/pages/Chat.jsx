import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { chatsApi, usersApi } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useChatWebSocket } from '../hooks/useChatWebSocket';

export default function Chat() {
  const { id } = useParams();
  const [messages, setMessages] = useState([]);
  const [conversation, setConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [users, setUsers] = useState([]);
  const [showNewChat, setShowNewChat] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);
  const { user } = useAuth();

  const loadConversation = async () => {
    try {
      const res = await chatsApi.getConversations();
      const all = res.data.results || res.data;
      const found = all.find((c) => c.id == id);
      setConversation(found || null);
    } catch (err) {
      console.error('Failed to load conversation', err);
    }
  };

  const loadMessages = async () => {
    try {
      const res = await chatsApi.getMessages(id);
      setMessages(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load messages', err);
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

  useEffect(() => {
    loadConversation();
    loadMessages();
    loadUsers();
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const sendMessageViaApi = async (text) => {
    setSending(true);
    try {
      const res = await chatsApi.sendMessage({
        conversation: id,
        content: text.trim(),
      });
      setMessages((prev) => [...prev, res.data]);
      setConversation((prev) => ({ ...prev, last_message: res.data }));
    } catch (err) {
      console.error('Failed to send message', err);
    } finally {
      setSending(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const text = newMessage.trim();
    if (!text || sending) return;
    setNewMessage('');
    await sendMessageViaApi(text);
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    send({ type: 'typing_start' });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      send({ type: 'typing_stop' });
    }, 1500);
  };

  const handleStartConversation = async (userId) => {
    try {
      const res = await chatsApi.startConversation(userId);
      window.location.href = `/chats/${res.data.id}`;
    } catch (err) {
      console.error('Failed to start conversation', err);
    }
  };

  const getOtherParticipant = () => {
    if (!conversation) return null;
    const others = conversation.participants?.filter((p) => p.id !== user?.id) || conversation.participants?.filter((p) => p !== user?.id);
    return others[0] || null;
  };

  const handleIncomingMessage = useCallback((message) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === message.id)) return prev;
      return [...prev, message];
    });
    setConversation((prev) => ({ ...prev, last_message: message }));
  }, []);

  const handleTypingStart = useCallback((data) => {
    setTypingUsers((prev) => ({ ...prev, [data.user_id]: data.username }));
  }, []);

  const handleTypingStop = useCallback((data) => {
    setTypingUsers((prev) => {
      const next = { ...prev };
      delete next[data.user_id];
      return next;
    });
  }, []);

  const { send } = useChatWebSocket(id, {
    onMessage: handleIncomingMessage,
    onTypingStart: handleTypingStart,
    onTypingStop: handleTypingStop,
  });

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            send({ type: 'mark_read' });
          }
        });
      },
      { threshold: 0.5 }
    );

    const lastMessage = messagesEndRef.current?.previousElementSibling;
    if (lastMessage) observer.observe(lastMessage);

    return () => observer.disconnect();
  }, [messages, send]);

  const other = getOtherParticipant();
  const typingNames = Object.values(typingUsers);
  const isOtherTyping = typingNames.length > 0;

  if (loading) return <div className="loading">Loading chat...</div>;

  return (
    <div className="chat-page">
      <div className="chat-header">
        <Link to="/chats" className="chat-back">← Back</Link>
        {other ? (
          <div className="chat-header-info">
            <img
              src={other.profile_picture || 'https://via.placeholder.com/36'}
              className="nav-avatar"
              alt=""
            />
            <span className="chat-header-name">{other.username}</span>
          </div>
        ) : (
          <span className="chat-header-name">Chat</span>
        )}
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-state">
            <p>No messages yet. Say hello!</p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-bubble ${msg.sender?.id === user?.id ? 'sent' : 'received'}`}
            >
              <p>{msg.content}</p>
              <span className="message-time">
                {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))
        )}
        {isOtherTyping && (
          <div className="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-bar" onSubmit={handleSend}>
        <input
          type="text"
          value={newMessage}
          onChange={handleInputChange}
          placeholder="Type a message..."
          disabled={sending}
        />
        <button type="submit" disabled={sending || !newMessage.trim()}>
          Send
        </button>
      </form>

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
