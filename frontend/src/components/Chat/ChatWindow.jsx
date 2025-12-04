import { useState, useEffect, useRef } from 'react';
import { getSocket } from '../../services/socket';
import { messageAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './Chat.css';

const ChatWindow = ({ channel }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isInitialLoad = useRef(true);

  useEffect(() => {
    if (channel) {
      // Reset state for new channel
      setMessages([]);
      setPage(1);
      setHasMore(true);
      isInitialLoad.current = true;
      loadMessages(1);

      const socket = getSocket();
      if (socket) {
        socket.emit('channel:join', channel._id);

        socket.on('message:new', handleNewMessage);
        socket.on('typing:user', handleTypingStart);
        socket.on('typing:stop', handleTypingStop);

        return () => {
          socket.off('message:new', handleNewMessage);
          socket.off('typing:user', handleTypingStart);
          socket.off('typing:stop', handleTypingStop);
        };
      }
    }
  }, [channel?._id]);

  useEffect(() => {
    // Scroll to bottom only on initial load or when sending a new message
    if (isInitialLoad.current && messages.length > 0) {
      scrollToBottom();
      isInitialLoad.current = false;
    }
  }, [messages]);

  const loadMessages = async (pageNum) => {
    if (loading || !channel) return;

    setLoading(true);
    try {
      const response = await messageAPI.getMessages(channel._id, pageNum);
      const { messages: newMessages, pagination } = response.data;

      if (pageNum === 1) {
        setMessages(newMessages);
      } else {
        // Prepend older messages
        setMessages(prev => [...newMessages, ...prev]);
      }

      setHasMore(pagination.hasMore);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewMessage = (data) => {
    if (data.message.channel === channel._id) {
      setMessages(prev => [...prev, data.message]);
      // Scroll to bottom when receiving a new message
      setTimeout(scrollToBottom, 100);
    }
  };

  const handleTypingStart = (data) => {
    if (data.channelId === channel._id && data.userId !== user._id) {
      setTypingUsers(prev => new Set([...prev, data.username]));
    }
  };

  const handleTypingStop = (data) => {
    if (data.channelId === channel._id) {
      setTypingUsers(prev => {
        const newSet = new Set(prev);
        // Find and remove by userId
        const username = Array.from(prev).find(() => true);
        newSet.delete(username);
        return newSet;
      });
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLoadMore = () => {
    if (hasMore && !loading) {
      const container = messagesContainerRef.current;
      const scrollHeightBefore = container.scrollHeight;
      const scrollTopBefore = container.scrollTop;

      loadMessages(page + 1).then(() => {
        // Maintain scroll position after loading older messages
        requestAnimationFrame(() => {
          const scrollHeightAfter = container.scrollHeight;
          container.scrollTop = scrollTopBefore + (scrollHeightAfter - scrollHeightBefore);
        });
      });
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) return;

    const socket = getSocket();
    if (socket) {
      socket.emit('message:send', {
        channelId: channel._id,
        content: newMessage.trim()
      });

      setNewMessage('');
      
      // Stop typing indicator
      socket.emit('typing:stop', { channelId: channel._id });
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleTyping = (e) => {
    setNewMessage(e.target.value);

    const socket = getSocket();
    if (socket && e.target.value.length > 0) {
      socket.emit('typing:start', { channelId: channel._id });

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Stop typing after 2 seconds of inactivity
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing:stop', { channelId: channel._id });
      }, 2000);
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  if (!channel) return null;

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h2># {channel.name}</h2>
        {channel.description && <p>{channel.description}</p>}
      </div>

      <div className="messages-container" ref={messagesContainerRef}>
        {hasMore && (
          <button 
            onClick={handleLoadMore} 
            className="load-more-btn"
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Load older messages'}
          </button>
        )}

        <div className="messages-list">
          {messages.map((message, index) => {
            const isOwn = message.sender._id === user._id;
            const showSender = index === 0 || messages[index - 1].sender._id !== message.sender._id;

            return (
              <div
                key={message._id}
                className={`message ${isOwn ? 'own' : ''}`}
              >
                {showSender && (
                  <div className="message-sender">
                    {message.sender.username}
                  </div>
                )}
                <div className="message-content">
                  <span>{message.content}</span>
                  <span className="message-time">{formatTime(message.createdAt)}</span>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {typingUsers.size > 0 && (
          <div className="typing-indicator">
            {Array.from(typingUsers).join(', ')} {typingUsers.size === 1 ? 'is' : 'are'} typing...
          </div>
        )}
      </div>

      <form className="message-input-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          value={newMessage}
          onChange={handleTyping}
          placeholder={`Message #${channel.name}`}
          className="message-input"
        />
        <button type="submit" className="send-button" disabled={!newMessage.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
