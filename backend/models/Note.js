const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 200
  },
  content: {
    type: String,
    required: [true, 'Content is required'],
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isPinned: {
    type: Boolean,
    default: false
  },
  color: {
    type: String,
    default: '#1e1e2e'
  },
  status: {
    type: String,
    enum: ['none', 'todo', 'in-progress', 'done'],
    default: 'none'
  },
  attachments: [{
    name: String,
    url: String,
    fileType: String,
    size: Number
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  collaborators: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['editor', 'viewer'], default: 'viewer' }
  }],
  reminders: [{
    date: Date,
    title: String,
    isNotified: { type: Boolean, default: false }
  }],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for search functionality
noteSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Index for user-specific queries
noteSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Note', noteSchema);
