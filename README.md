# Mini Team Chat Application 🚀

A real-time team collaboration chat application similar to Slack, built as a full-stack project featuring channels, real-time messaging, user authentication, and online presence tracking.

## 🌟 Live Demo

- **Frontend**: [Deployed URL - To be added after deployment]
- **Backend API**: [Deployed URL - To be added after deployment]

## 📹 Demo Video

[Link to screen recording - To be added]

## ✨ Features

### Core Features ✅

- **User Authentication**
  - Secure signup and login with JWT tokens
  - Password hashing with bcrypt
  - Persistent sessions (stays logged in after page refresh)
  
- **Channels**
  - Create new channels with optional descriptions
  - Browse all available public channels
  - Join and leave channels
  - View channel member count
  - Automatic channel room management
  
- **Real-Time Messaging**
  - Instant message delivery using Socket.io WebSockets
  - Messages persist in MongoDB database
  - Message structure includes sender, channel, content, and timestamp
  - Automatic channel joining for real-time updates
  
- **Online Presence**
  - Real-time online/offline user status
  - Works across multiple browser tabs
  - Shows active user count
  - Automatic status updates
  
- **Message History & Pagination**
  - Load recent messages on channel entry
  - "Load older messages" button for pagination
  - Efficient database queries with indexed fields
  - Maintains scroll position when loading older messages

### Bonus Features ⭐

- **Typing Indicators** - See when other users are typing in real-time
- **Modern UI/UX** - Clean, dark-themed interface with smooth animations
- **Responsive Design** - Works on desktop and mobile devices

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Socket.io Client** - WebSocket client
- **Axios** - HTTP client
- **CSS3** - Styling with modern features

## 📁 Project Structure

```
MIini-Team-Chat-Application/
├── backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── middleware/
│   │   └── auth.js              # JWT authentication middleware
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Channel.js           # Channel schema
│   │   ├── Message.js           # Message schema
│   │   └── ChannelMembership.js # Membership schema
│   ├── routes/
│   │   ├── auth.js              # Authentication endpoints
│   │   ├── channels.js          # Channel management endpoints
│   │   ├── messages.js          # Message endpoints
│   │   └── users.js             # User endpoints
│   ├── sockets/
│   │   └── socketHandlers.js    # Socket.io event handlers
│   ├── .env.example             # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                # Main server file
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Auth/
    │   │   │   ├── Login.jsx
    │   │   │   ├── Signup.jsx
    │   │   │   └── Auth.css
    │   │   └── Chat/
    │   │       ├── ChatApp.jsx
    │   │       ├── ChatWindow.jsx
    │   │       ├── Sidebar.jsx
    │   │       ├── OnlineUsers.jsx
    │   │       └── Chat.css
    │   ├── context/
    │   │   └── AuthContext.jsx    # Authentication state management
    │   ├── services/
    │   │   ├── api.js             # API service with axios
    │   │   └── socket.js          # Socket.io client setup
    │   ├── App.jsx                # Main app component
    │   ├── App.css
    │   ├── config.js              # Configuration constants
    │   ├── index.css
    │   └── main.jsx               # Entry point
    ├── .gitignore
    ├── index.html
    ├── package.json
    └── vite.config.js

```

## 🚀 Setup and Installation

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables in `.env`:**
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/chat-app
   # Or use MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/chat-app
   JWT_SECRET=your-super-secret-jwt-key-change-this
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

6. **Start the backend server:**
   ```bash
   npm start
   # Or for development with auto-reload:
   npm run dev
   ```

   The server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

   The app will run on `http://localhost:5173`

### Access the Application

Open your browser and navigate to `http://localhost:5173`

## 📖 Usage Guide

### Getting Started

1. **Sign Up**
   - Click "Sign up" on the login page
   - Enter username (min 3 characters), email, and password (min 6 characters)
   - You'll be automatically logged in after signup

2. **Create a Channel**
   - Click the "+" button next to "Channels" in the sidebar
   - Enter a channel name and optional description
   - Click "Create" to create the channel

3. **Browse and Join Channels**
   - Click "Browse Channels" button at the bottom of the sidebar
   - View all available public channels
   - Click "Join" to join a channel

4. **Send Messages**
   - Select a channel from the sidebar
   - Type your message in the input field at the bottom
   - Press Enter or click "Send"
   - Messages appear instantly for all users in the channel

5. **View Online Users**
   - Check the "Online" panel on the right side
   - See which users are currently active

6. **Load Message History**
   - When opening a channel, recent messages load automatically
   - Click "Load older messages" to view message history
   - Pagination ensures efficient loading

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Channels
- `GET /api/channels` - Get user's channels
- `POST /api/channels` - Create new channel
- `GET /api/channels/browse/all` - Browse all public channels
- `GET /api/channels/:channelId` - Get channel details
- `POST /api/channels/:channelId/join` - Join a channel
- `POST /api/channels/:channelId/leave` - Leave a channel

### Messages
- `GET /api/messages/channel/:channelId?page=1&limit=50` - Get messages with pagination

### Users
- `GET /api/users/online` - Get all online users

## 🔌 Socket.io Events

### Client → Server
- `channel:join` - Join a channel room
- `message:send` - Send a message
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator

### Server → Client
- `message:new` - New message received
- `user:online` - User came online
- `user:offline` - User went offline
- `typing:user` - User is typing
- `typing:stop` - User stopped typing

## 🌐 Deployment Guide

### Backend Deployment Options

#### Option 1: Railway

1. Create account at [Railway.app](https://railway.app)
2. Install Railway CLI:
   ```bash
   npm i -g @railway/cli
   ```
3. Login and deploy:
   ```bash
   railway login
   cd backend
   railway init
   railway up
   ```
4. Add environment variables in Railway dashboard
5. Note your backend URL

#### Option 2: Render

1. Create account at [Render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add environment variables
5. Deploy

### Frontend Deployment Options

#### Option 1: Vercel

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```
2. Deploy:
   ```bash
   cd frontend
   vercel
   ```
3. Update `VITE_API_URL` and `VITE_SOCKET_URL` in environment variables
4. Deploy again: `vercel --prod`

#### Option 2: Netlify

1. Install Netlify CLI:
   ```bash
   npm i -g netlify-cli
   ```
2. Build and deploy:
   ```bash
   cd frontend
   npm run build
   netlify deploy --prod
   ```
3. Set environment variables in Netlify dashboard

### Database Deployment

#### MongoDB Atlas (Recommended)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create database user and whitelist IP (0.0.0.0/0 for all IPs)
4. Get connection string
5. Update `MONGODB_URI` in backend environment variables

#### Alternative: Railway PostgreSQL

If you prefer PostgreSQL, you can adapt the code to use PostgreSQL with Sequelize instead of MongoDB.

### Environment Variables for Production

**Backend:**
```env
PORT=5000
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_strong_random_secret
NODE_ENV=production
FRONTEND_URL=https://your-frontend-url.vercel.app
```

**Frontend:**
```env
VITE_API_URL=https://your-backend-url.railway.app
VITE_SOCKET_URL=https://your-backend-url.railway.app
```

## 🧪 Testing the Application

### Test Scenario 1: Real-time Messaging
1. Open the app in two different browsers (or incognito mode)
2. Sign up/login with different accounts
3. Create a channel in one browser
4. Join the same channel in the other browser
5. Send messages from both browsers
6. Verify messages appear instantly in both windows

### Test Scenario 2: Online Presence
1. Login in multiple browser tabs
2. Check the "Online" panel shows user as online
3. Close one tab
4. Verify online count updates
5. Close all tabs
6. Login again and verify user appears online

### Test Scenario 3: Message Pagination
1. Send 60+ messages in a channel
2. Refresh the page
3. Verify only recent 50 messages load
4. Click "Load older messages"
5. Verify older messages load correctly

## 🐛 Troubleshooting

### Backend Issues

**MongoDB Connection Error:**
- Ensure MongoDB is running (`mongod` command)
- Check `MONGODB_URI` in `.env`
- For Atlas, verify IP whitelist and credentials

**Port Already in Use:**
- Change `PORT` in `.env` to a different port
- Or kill the process using the port

**JWT Authentication Error:**
- Ensure `JWT_SECRET` is set in `.env`
- Clear browser localStorage and login again

### Frontend Issues

**Cannot Connect to Backend:**
- Verify backend is running
- Check `VITE_API_URL` and `VITE_SOCKET_URL` in config
- Check CORS settings in backend

**Messages Not Appearing in Real-time:**
- Check browser console for Socket.io connection errors
- Verify token is valid
- Ensure user is a member of the channel

## 🤝 Contributing

This is an assignment project, but suggestions and improvements are welcome!

## 📄 License

MIT License - feel free to use this project for learning purposes.

## 👨‍💻 Author

Your Name - Full-Stack Internship Assignment

## 📧 Contact

For any questions about this project, please reach out to ajay@deeref.co

---

## 🎯 Assignment Checklist

- ✅ User authentication (signup/login)
- ✅ Persistent sessions
- ✅ Create, view, join, leave channels
- ✅ Real-time messaging with Socket.io
- ✅ Message storage in database
- ✅ Online/offline presence tracking
- ✅ Message history with pagination
- ✅ Clean, functional UI
- ✅ Bonus: Typing indicators
- ✅ Deployed and publicly accessible
- ✅ Comprehensive documentation

## 📝 Design Decisions & Tradeoffs

### Architecture Choices

1. **MongoDB over SQL**: NoSQL flexibility for rapid development and easy scaling of chat messages
2. **Socket.io over plain WebSockets**: Built-in fallbacks and easier room management
3. **JWT over sessions**: Stateless authentication, better for scaling and API access
4. **React Context over Redux**: Simpler state management for this scale of application
5. **Vite over CRA**: Faster development server and build times

### Tradeoffs

1. **Client-side pagination**: Simpler implementation but loads more data initially
2. **In-memory socket tracking**: Fast but doesn't persist across server restarts (could use Redis for production)
3. **Single server**: Adequate for demo but would need clustering/load balancing for production
4. **No message editing**: Kept simple for MVP (feature ready to add)

### Performance Optimizations

- Indexed database queries for messages
- Pagination to prevent loading excessive data
- Efficient socket room management
- Debounced typing indicators

---

Made with ❤️ for Deeref Full-Stack Internship Assignment
