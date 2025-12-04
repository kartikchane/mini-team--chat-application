import mongoose from 'mongoose';

const channelMembershipSchema = new mongoose.Schema({
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },
  joinedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound index to ensure unique user-channel pairs
channelMembershipSchema.index({ channel: 1, user: 1 }, { unique: true });

export default mongoose.model('ChannelMembership', channelMembershipSchema);
