const express = require('express');
const User = require('../models/User');
const Note = require('../models/Note');
const auth = require('../middleware/auth');

const router = express.Router();

// Middleware to ensure user is an admin
const adminAuth = async (req, res, next) => {
  try {
    // Assuming req.user is populated by normal auth middleware
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }
    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({ message: 'Server error checking admin privileges' });
  }
};

// All admin routes require both basic auth and admin role
router.use(auth, adminAuth);

// @route   GET /api/admin/stats
// @desc    Get system statistics
// @access  Admin
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalNotes = await Note.countDocuments();
    const publicNotes = await Note.countDocuments({ isPublic: true });
    
    res.json({ totalUsers, totalNotes, publicNotes });
  } catch (error) {
    console.error('Fetch stats error:', error);
    res.status(500).json({ message: 'Server error fetching stats' });
  }
});

// @route   GET /api/admin/public-notes
// @desc    Get all public notes globally
// @access  Admin
router.get('/public-notes', async (req, res) => {
  try {
    const notes = await Note.find({ isPublic: true })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(notes);
  } catch (error) {
    console.error('Fetch public notes error:', error);
    res.status(500).json({ message: 'Server error fetching public notes' });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users (with note counts)
// @access  Admin
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    // Fetch note counts for each user
    const usersWithStats = await Promise.all(users.map(async (user) => {
      const noteCount = await Note.countDocuments({ user: user._id });
      return {
        ...user.toObject(),
        noteCount
      };
    }));

    res.json(usersWithStats);
  } catch (error) {
    console.error('Fetch users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user and their notes
// @access  Admin
router.delete('/users/:id', async (req, res) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete all user notes
    await Note.deleteMany({ user: user._id });
    
    // Delete user
    await User.findByIdAndDelete(user._id);

    res.json({ message: 'User and all associated notes deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Server error deleting user' });
  }
});

module.exports = router;
