import './Chat.css';

const Sidebar = ({
  channels,
  selectedChannel,
  onChannelSelect,
  onCreateChannel,
  onBrowseChannels,
  onLeaveChannel,
  user,
  onLogout
}) => {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Team Chat</h2>
        <div className="user-info">
          <span className="user-name">{user?.username}</span>
          <button onClick={onLogout} className="btn-logout" title="Logout">
            🚪
          </button>
        </div>
      </div>

      <div className="sidebar-section">
        <div className="section-header">
          <h3>Channels</h3>
          <button onClick={onCreateChannel} className="btn-icon" title="Create channel">
            +
          </button>
        </div>
        
        <div className="channel-list">
          {channels.map(channel => (
            <div
              key={channel._id}
              className={`channel-item ${selectedChannel?._id === channel._id ? 'active' : ''}`}
              onClick={() => onChannelSelect(channel)}
            >
              <span className="channel-name"># {channel.name}</span>
              <span className="channel-count">{channel.memberCount}</span>
            </div>
          ))}
          
          {channels.length === 0 && (
            <p className="empty-message">No channels yet</p>
          )}
        </div>
        
        <button onClick={onBrowseChannels} className="btn-browse">
          Browse Channels
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
