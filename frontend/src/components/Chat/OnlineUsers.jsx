import './Chat.css';

const OnlineUsers = ({ users, currentUserId }) => {
  const onlineUsers = users.filter(u => u.isOnline && u._id !== currentUserId);

  return (
    <div className="online-users">
      <div className="online-users-header">
        <h3>Online</h3>
        <span className="online-count">{onlineUsers.length}</span>
      </div>
      
      <div className="users-list">
        {onlineUsers.map(user => (
          <div key={user._id} className="user-item">
            <span className="status-indicator online"></span>
            <span className="user-name">{user.username}</span>
          </div>
        ))}
        
        {onlineUsers.length === 0 && (
          <p className="empty-message">No other users online</p>
        )}
      </div>
    </div>
  );
};

export default OnlineUsers;
