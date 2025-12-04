import Message from '../models/Message.js';
import User from '../models/User.js';
import ChannelMembership from '../models/ChannelMembership.js';
import { socketAuth } from '../middleware/auth.js';

const userSockets = new Map(); // userId -> Set of socket ids

export const setupSocketHandlers = (io) => {
  // Socket authentication middleware
  io.use(socketAuth);

  io.on('connection', async (socket) => {
    const userId = socket.userId.toString();
    console.log(`User connected: ${userId}`);

    // Track user socket
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId).add(socket.id);

    // Update user online status
    await User.findByIdAndUpdate(userId, {
      isOnline: true,
      lastSeen: new Date()
    });

    // Broadcast user online status
    io.emit('user:online', {
      userId,
      username: socket.user.username
    });

    // Join user's channels
    const memberships = await ChannelMembership.find({ user: userId });
    memberships.forEach(membership => {
      socket.join(`channel:${membership.channel}`);
    });

    // Handle joining a channel room
    socket.on('channel:join', async (channelId) => {
      try {
        // Verify membership
        const membership = await ChannelMembership.findOne({
          channel: channelId,
          user: userId
        });

        if (membership) {
          socket.join(`channel:${channelId}`);
          console.log(`User ${userId} joined channel ${channelId}`);
        }
      } catch (error) {
        console.error('Channel join error:', error);
      }
    });

    // Handle sending a message
    socket.on('message:send', async (data) => {
      try {
        const { channelId, content } = data;

        // Verify membership
        const membership = await ChannelMembership.findOne({
          channel: channelId,
          user: userId
        });

        if (!membership) {
          socket.emit('error', { message: 'Not a member of this channel' });
          return;
        }

        // Create message
        const message = new Message({
          channel: channelId,
          sender: userId,
          content: content.trim()
        });

        await message.save();

        // Populate sender info
        await message.populate('sender', 'username email');

        // Broadcast to all users in the channel
        io.to(`channel:${channelId}`).emit('message:new', {
          message: message.toObject()
        });

        console.log(`Message sent to channel ${channelId} by user ${userId}`);
      } catch (error) {
        console.error('Message send error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle typing indicator
    socket.on('typing:start', (data) => {
      const { channelId } = data;
      socket.to(`channel:${channelId}`).emit('typing:user', {
        userId,
        username: socket.user.username,
        channelId
      });
    });

    socket.on('typing:stop', (data) => {
      const { channelId } = data;
      socket.to(`channel:${channelId}`).emit('typing:stop', {
        userId,
        channelId
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${userId}`);

      // Remove socket from tracking
      const userSocketSet = userSockets.get(userId);
      if (userSocketSet) {
        userSocketSet.delete(socket.id);

        // If user has no more active sockets, mark as offline
        if (userSocketSet.size === 0) {
          userSockets.delete(userId);

          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date()
          });

          // Broadcast user offline status
          io.emit('user:offline', {
            userId,
            username: socket.user.username
          });
        }
      }
    });
  });
};

export const getIO = () => io;
