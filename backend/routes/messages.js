import express from 'express';
import { auth } from '../middleware/auth.js';
import Message from '../models/Message.js';
import ChannelMembership from '../models/ChannelMembership.js';

const router = express.Router();

// Get messages for a channel with pagination
router.get('/channel/:channelId', auth, async (req, res) => {
  try {
    const { channelId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Check if user is a member of the channel
    const membership = await ChannelMembership.findOne({
      channel: channelId,
      user: req.userId
    });

    if (!membership) {
      return res.status(403).json({ error: 'You are not a member of this channel' });
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get messages with pagination (newest first)
    const messages = await Message.find({ channel: channelId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('sender', 'username email')
      .lean();

    // Reverse to show oldest first in the response
    messages.reverse();

    // Get total count for pagination info
    const totalMessages = await Message.countDocuments({ channel: channelId });
    const hasMore = skip + messages.length < totalMessages;

    res.json({
      messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalMessages,
        hasMore
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
