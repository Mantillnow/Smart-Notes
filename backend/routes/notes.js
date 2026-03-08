const express = require('express');
const { body, validationResult } = require('express-validator');
const Note = require('../models/Note');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// GET a public note by ID (Must be BEFORE auth middleware to allow public access)
router.get('/public/:id', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, isPublic: true })
      .populate('user', 'name')
      .populate('collaborators.user', 'name');
      
    if (!note) {
      return res.status(404).json({ message: 'Note not found or not public' });
    }
    
    // Convert to a simplified object so the frontend knows it's read-only
    const publicNote = { ...note.toObject(), readOnly: true };
    res.json(publicNote);
  } catch (error) {
    console.error('Fetch public note error:', error);
    res.status(500).json({ message: 'Server error fetching public note' });
  }
});

// All routes require authentication
router.use(auth);

// @route   GET /api/notes
// @desc    Get all notes for the authenticated user
// @access  Private
router.get('/', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id })
      .sort({ isPinned: -1, updatedAt: -1 });
    res.json(notes);
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({ message: 'Server error fetching notes' });
  }
});

// @route   GET /api/notes/analytics
// @desc    Get analytics data for user's notes
// @access  Private
router.get('/analytics', async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id });
    
    // Tag frequency
    const tagMap = {};
    let totalWords = 0;
    const weeklyData = {};
    const hourlyData = {};
    const statusCounts = { none: 0, todo: 0, 'in-progress': 0, done: 0 };
    
    notes.forEach(note => {
      // Tags
      (note.tags || []).forEach(tag => {
        tagMap[tag] = (tagMap[tag] || 0) + 1;
      });
      // Word count
      totalWords += (note.content || '').split(/\s+/).filter(w => w).length;
      // Weekly
      const weekKey = new Date(note.createdAt).toISOString().slice(0, 10);
      weeklyData[weekKey] = (weeklyData[weekKey] || 0) + 1;
      // Hourly activity
      const hour = new Date(note.createdAt).getHours();
      hourlyData[hour] = (hourlyData[hour] || 0) + 1;
      // Status
      statusCounts[note.status || 'none']++;
    });
    
    res.json({
      totalNotes: notes.length,
      totalWords,
      totalTags: Object.keys(tagMap).length,
      tagFrequency: Object.entries(tagMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      weeklyData: Object.entries(weeklyData).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date)),
      hourlyActivity: Object.entries(hourlyData).map(([hour, count]) => ({ hour: parseInt(hour), count })),
      statusCounts,
      pinnedCount: notes.filter(n => n.isPinned).length,
      avgWordsPerNote: notes.length ? Math.round(totalWords / notes.length) : 0
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
});

// @route   GET /api/notes/search
// @desc    Search notes by query
// @access  Private
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      const notes = await Note.find({ user: req.user.id })
        .sort({ isPinned: -1, updatedAt: -1 });
      return res.json(notes);
    }

    const searchRegex = new RegExp(q, 'i');
    const notes = await Note.find({
      user: req.user.id,
      $or: [
        { title: searchRegex },
        { content: searchRegex },
        { tags: searchRegex }
      ]
    }).sort({ isPinned: -1, updatedAt: -1 });

    res.json(notes);
  } catch (error) {
    console.error('Search notes error:', error);
    res.status(500).json({ message: 'Server error searching notes' });
  }
});

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').trim().notEmpty().withMessage('Content is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { title, content, tags, color, status } = req.body;

    const note = new Note({
      title,
      content,
      tags: tags || [],
      color: color || '#1e1e2e',
      status: status || 'none',
      user: req.user.id
    });

    await note.save();
    res.status(201).json(note);
  } catch (error) {
    console.error('Create note error:', error);
    res.status(500).json({ message: 'Server error creating note' });
  }
});

// @route   PUT /api/notes/:id
// @desc    Update a note
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { title, content, tags, color, status } = req.body;

    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (tags !== undefined) note.tags = tags;
    if (color !== undefined) note.color = color;
    if (status !== undefined) note.status = status;

    await note.save();
    res.json(note);
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({ message: 'Server error updating note' });
  }
});

// @route   PUT /api/notes/:id/pin
// @desc    Toggle pin status of a note
// @access  Private
router.put('/:id/pin', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    note.isPinned = !note.isPinned;
    await note.save();
    res.json(note);
  } catch (error) {
    console.error('Toggle pin error:', error);
    res.status(500).json({ message: 'Server error toggling pin' });
  }
});

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id });
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    
    // Allow owner or admin to delete
    if (note.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this note' });
    }
    
    await note.deleteOne();
    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({ message: 'Server error deleting note' });
  }
});

// @route   POST /api/notes/:id/attachments
// @desc    Upload an attachment to a note
// @access  Private
router.post('/:id/attachments', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    const newAttachment = {
      name: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      size: req.file.size
    };

    note.attachments.push(newAttachment);
    await note.save();

    res.json({ message: 'File uploaded successfully', attachment: newAttachment });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Upload failed: ' + error.message });
  }
});

// @route   PUT /api/notes/:id/share
// @desc    Toggle note public visibility
// @access  Private
router.put('/:id/share', async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    note.isPublic = !note.isPublic;
    await note.save();

    res.json({ isPublic: note.isPublic, message: note.isPublic ? 'Note is now public' : 'Note is now private' });
  } catch (error) {
    console.error('Share toggle error:', error);
    res.status(500).json({ message: 'Server error toggling share status' });
  }
});

// @route   POST /api/notes/:id/collaborators
// @desc    Add a collaborator to a note by email
// @access  Private
router.post('/:id/collaborators', async (req, res) => {
  try {
    const { email, role } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });

    const collabUser = await User.findOne({ email: email.toLowerCase() });
    if (!collabUser) return res.status(404).json({ message: 'User with this email not found' });

    if (collabUser._id.toString() === req.user.id) {
      return res.status(400).json({ message: 'Cannot add yourself as collaborator' });
    }

    // Check if already collaborating
    const existing = note.collaborators.find(c => c.user.toString() === collabUser._id.toString());
    if (existing) {
      return res.status(400).json({ message: 'User is already a collaborator' });
    }

    note.collaborators.push({ user: collabUser._id, role: role || 'viewer' });
    await note.save();

    res.json({ message: 'Collaborator added successfully', collaborators: note.collaborators });
  } catch (error) {
    console.error('Add collaborator error:', error);
    res.status(500).json({ message: 'Server error adding collaborator' });
  }
});

// @route   POST /api/notes/:id/reminders
// @desc    Add or update a reminder for a note
// @access  Private
router.post('/:id/reminders', async (req, res) => {
  try {
    const { date, title } = req.body;
    if (!date) return res.status(400).json({ message: 'Date is required for reminder' });

    const note = await Note.findOne({ _id: req.params.id, user: req.user.id });
    if (!note) return res.status(404).json({ message: 'Note not found' });

    // Since a note might have multiple, for now let's just push one
    note.reminders.push({ date: new Date(date), title: title || note.title, isNotified: false });
    await note.save();

    res.json({ message: 'Reminder set successfully', reminders: note.reminders });
  } catch (error) {
    console.error('Set reminder error:', error);
    res.status(500).json({ message: 'Server error setting reminder' });
  }
});
module.exports = router;
