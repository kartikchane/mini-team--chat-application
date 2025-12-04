import express from 'express';
import { auth } from '../middleware/auth.js';
import Channel from '../models/Channel.js';
import ChannelMembership from '../models/ChannelMembership.js';
import User from '../models/User.js';

const router = express.Router();

// Get all channels (user has access to)
router.get('/', auth, async (req, res) => {
  try {
    // Get all channels where user is a member
    const memberships = await ChannelMembership.find({ user: req.userId })
      .populate('channel');

    const channels = memberships.map(m => m.channel);

    // Get member counts for each channel
    const channelsWithCounts = await Promise.all(
      channels.map(async (channel) => {
        const memberCount = await ChannelMembership.countDocuments({ channel: channel._id });
        return {
          ...channel.toObject(),
          memberCount
        };
      })
    );

    res.json({ channels: channelsWithCounts });
  } catch (error) {
    console.error('Get channels error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create a new channel
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Channel name is required' });
    }

    // Check if channel already exists
    const existingChannel = await Channel.findOne({ name: name.trim() });
    if (existingChannel) {
      return res.status(400).json({ error: 'Channel name already exists' });
    }

    // Create channel
    const channel = new Channel({
      name: name.trim(),
      description: description || '',
      creator: req.userId,
      isPrivate: isPrivate || false
    });

    await channel.save();

    // Add creator as admin member
    const membership = new ChannelMembership({
      channel: channel._id,
      user: req.userId,
      role: 'admin'
    });

    await membership.save();

    res.status(201).json({
      channel: {
        ...channel.toObject(),
        memberCount: 1
      }
    });
  } catch (error) {
    console.error('Create channel error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get channel details
router.get('/:channelId', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findById(channelId).populate('creator', 'username email');
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Check if user is a member
    const membership = await ChannelMembership.findOne({
      channel: channelId,
      user: req.userId
    });

    if (!membership) {
      return res.status(403).json({ error: 'You are not a member of this channel' });
    }

    // Get members
    const members = await ChannelMembership.find({ channel: channelId })
      .populate('user', 'username email isOnline lastSeen');

    res.json({
      channel: channel.toObject(),
      members: members.map(m => ({
        ...m.user.toObject(),
        role: m.role
      }))
    });
  } catch (error) {
    console.error('Get channel details error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Join a channel
router.post('/:channelId/join', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    // Check if already a member
    const existingMembership = await ChannelMembership.findOne({
      channel: channelId,
      user: req.userId
    });

    if (existingMembership) {
      return res.status(400).json({ error: 'Already a member of this channel' });
    }

    // Add membership
    const membership = new ChannelMembership({
      channel: channelId,
      user: req.userId,
      role: 'member'
    });

    await membership.save();

    res.json({ message: 'Successfully joined channel' });
  } catch (error) {
    console.error('Join channel error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Leave a channel
router.post('/:channelId/leave', auth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const membership = await ChannelMembership.findOneAndDelete({
      channel: channelId,
      user: req.userId
    });

    if (!membership) {
      return res.status(404).json({ error: 'Not a member of this channel' });
    }

    res.json({ message: 'Successfully left channel' });
  } catch (error) {
    console.error('Leave channel error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all available channels (to browse and join)
router.get('/browse/all', auth, async (req, res) => {
  try {
    // Get all public channels
    const allChannels = await Channel.find({ isPrivate: false });

    // Get channels user is already a member of
    const userMemberships = await ChannelMembership.find({ user: req.userId });
    const userChannelIds = userMemberships.map(m => m.channel.toString());

    // Get member counts and filter
    const channelsWithCounts = await Promise.all(
      allChannels.map(async (channel) => {
        const memberCount = await ChannelMembership.countDocuments({ channel: channel._id });
        return {
          ...channel.toObject(),
          memberCount,
          isMember: userChannelIds.includes(channel._id.toString())
        };
      })
    );

    res.json({ channels: channelsWithCounts });
  } catch (error) {
    console.error('Browse channels error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
