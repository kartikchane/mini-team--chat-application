import express from 'express';
import { auth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// Get all online users
router.get('/online', auth, async (req, res) => {
  try {
    const onlineUsers = await User.find({ isOnline: true })
      .select('username email isOnline lastSeen')
      .lean();

    res.json({ users: onlineUsers });
  } catch (error) {
    console.error('Get online users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
