import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import ChatWindow from './ChatWindow';
import OnlineUsers from './OnlineUsers';
import { getSocket } from '../../services/socket';
import { channelAPI, userAPI } from '../../services/api';
import './Chat.css';

const ChatApp = () => {
  const { user, logout } = useAuth();
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showBrowseChannels, setShowBrowseChannels] = useState(false);

  useEffect(() => {
    loadChannels();
    loadOnlineUsers();

    const socket = getSocket();
    if (socket) {
      socket.on('user:online', handleUserOnline);
      socket.on('user:offline', handleUserOffline);
    }

    return () => {
      if (socket) {
        socket.off('user:online', handleUserOnline);
        socket.off('user:offline', handleUserOffline);
      }
    };
  }, []);

  const loadChannels = async () => {
    try {
      const response = await channelAPI.getChannels();
      setChannels(response.data.channels);
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  };

  const loadOnlineUsers = async () => {
    try {
      const response = await userAPI.getOnlineUsers();
      setOnlineUsers(response.data.users);
    } catch (error) {
      console.error('Failed to load online users:', error);
    }
  };

  const handleUserOnline = (data) => {
    setOnlineUsers(prev => {
      const exists = prev.find(u => u._id === data.userId);
      if (!exists) {
        return [...prev, { _id: data.userId, username: data.username, isOnline: true }];
      }
      return prev.map(u => u._id === data.userId ? { ...u, isOnline: true } : u);
    });
  };

  const handleUserOffline = (data) => {
    setOnlineUsers(prev => 
      prev.map(u => u._id === data.userId ? { ...u, isOnline: false } : u)
        .filter(u => u.isOnline)
    );
  };

  const handleChannelSelect = (channel) => {
    setSelectedChannel(channel);
  };

  const handleCreateChannel = async (name, description) => {
    try {
      const response = await channelAPI.createChannel({ name, description });
      const newChannel = response.data.channel;
      setChannels(prev => [...prev, newChannel]);
      setSelectedChannel(newChannel);
      setShowCreateChannel(false);
      
      // Join the channel room via socket
      const socket = getSocket();
      if (socket) {
        socket.emit('channel:join', newChannel._id);
      }
    } catch (error) {
      console.error('Failed to create channel:', error);
      alert(error.response?.data?.error || 'Failed to create channel');
    }
  };

  const handleJoinChannel = async (channelId) => {
    try {
      await channelAPI.joinChannel(channelId);
      await loadChannels();
      
      // Join the channel room via socket
      const socket = getSocket();
      if (socket) {
        socket.emit('channel:join', channelId);
      }
      
      setShowBrowseChannels(false);
    } catch (error) {
      console.error('Failed to join channel:', error);
      alert(error.response?.data?.error || 'Failed to join channel');
    }
  };

  const handleLeaveChannel = async (channelId) => {
    try {
      await channelAPI.leaveChannel(channelId);
      setChannels(prev => prev.filter(c => c._id !== channelId));
      if (selectedChannel?._id === channelId) {
        setSelectedChannel(null);
      }
    } catch (error) {
      console.error('Failed to leave channel:', error);
      alert(error.response?.data?.error || 'Failed to leave channel');
    }
  };

  return (
    <div className="chat-app">
      <Sidebar
        channels={channels}
        selectedChannel={selectedChannel}
        onChannelSelect={handleChannelSelect}
        onCreateChannel={() => setShowCreateChannel(true)}
        onBrowseChannels={() => setShowBrowseChannels(true)}
        onLeaveChannel={handleLeaveChannel}
        user={user}
        onLogout={logout}
      />

      <div className="main-content">
        {selectedChannel ? (
          <ChatWindow channel={selectedChannel} />
        ) : (
          <div className="no-channel-selected">
            <h2>Welcome to Team Chat!</h2>
            <p>Select a channel from the sidebar to start chatting</p>
            <p>or create a new channel to get started.</p>
          </div>
        )}
      </div>

      <OnlineUsers users={onlineUsers} currentUserId={user?._id} />

      {showCreateChannel && (
        <CreateChannelModal
          onClose={() => setShowCreateChannel(false)}
          onCreate={handleCreateChannel}
        />
      )}

      {showBrowseChannels && (
        <BrowseChannelsModal
          onClose={() => setShowBrowseChannels(false)}
          onJoin={handleJoinChannel}
        />
      )}
    </div>
  );
};

const CreateChannelModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name.trim(), description.trim());
      setName('');
      setDescription('');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Create New Channel</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Channel Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., general, random"
              required
            />
          </div>
          <div className="form-group">
            <label>Description (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's this channel about?"
              rows={3}
            />
          </div>
          <div className="modal-actions">
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Create</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const BrowseChannelsModal = ({ onClose, onJoin }) => {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      const response = await channelAPI.browseChannels();
      setChannels(response.data.channels);
    } catch (error) {
      console.error('Failed to load channels:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal browse-modal" onClick={(e) => e.stopPropagation()}>
        <h2>Browse Channels</h2>
        {loading ? (
          <p>Loading channels...</p>
        ) : (
          <div className="channel-list">
            {channels.map(channel => (
              <div key={channel._id} className="channel-item">
                <div className="channel-info">
                  <h3>#{channel.name}</h3>
                  {channel.description && <p>{channel.description}</p>}
                  <small>{channel.memberCount} members</small>
                </div>
                {!channel.isMember && (
                  <button
                    onClick={() => onJoin(channel._id)}
                    className="btn-primary"
                  >
                    Join
                  </button>
                )}
                {channel.isMember && (
                  <span className="joined-badge">Joined</span>
                )}
              </div>
            ))}
            {channels.length === 0 && (
              <p>No channels available. Create one to get started!</p>
            )}
          </div>
        )}
        <div className="modal-actions">
          <button onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default ChatApp;
