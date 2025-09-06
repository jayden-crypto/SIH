import User from '../models/user.model.js';
import MoodLog from '../models/moodLog.model.js';
import AnonymousPost from '../models/anonymousPost.model.js';
import Booking from '../models/booking.model.js';

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  try {
    // Get user statistics
    const userCount = await User.countDocuments();
    const studentCount = await User.countDocuments({ role: 'student' });
    const counselorCount = await User.countDocuments({ role: 'counselor' });
    const adminCount = await User.countDocuments({ role: 'admin' });
    
    // Get mood log statistics
    const moodLogCount = await MoodLog.countDocuments();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayMoodLogs = await MoodLog.countDocuments({
      createdAt: { $gte: today }
    });
    
    // Get post statistics
    const postCount = await AnonymousPost.countDocuments();
    const flaggedPosts = await AnonymousPost.countDocuments({ isFlagged: true });
    
    // Get booking statistics
    const bookingCount = await Booking.countDocuments();
    const upcomingBookings = await Booking.countDocuments({
      dateTime: { $gte: new Date() },
      status: { $ne: 'cancelled' }
    });

    res.json({
      users: {
        total: userCount,
        students: studentCount,
        counselors: counselorCount,
        admins: adminCount,
      },
      moodLogs: {
        total: moodLogCount,
        today: todayMoodLogs,
      },
      posts: {
        total: postCount,
        flagged: flaggedPosts,
      },
      bookings: {
        total: bookingCount,
        upcoming: upcomingBookings,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ message: 'Error fetching dashboard statistics' });
  }
};

// @desc    Get flagged posts for moderation
// @route   GET /api/admin/moderation
// @access  Private/Admin
export const getFlaggedPosts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const flaggedPosts = await AnonymousPost.find({ isFlagged: true })
      .sort({ 'flags.0.reportedAt': -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('flags.reportedBy', 'username email');

    const total = await AnonymousPost.countDocuments({ isFlagged: true });

    res.json({
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
      results: flaggedPosts,
    });
  } catch (error) {
    console.error('Error fetching flagged posts:', error);
    res.status(500).json({ message: 'Error fetching flagged posts' });
  }
};

// @desc    Moderate a post (approve or remove)
// @route   PATCH /api/admin/moderation/:id
// @access  Private/Admin
export const moderatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'approve' or 'remove'

    if (!['approve', 'remove'].includes(action)) {
      return res.status(400).json({ message: 'Invalid action' });
    }

    const post = await AnonymousPost.findById(id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (action === 'approve') {
      // Clear flags and keep the post
      post.isFlagged = false;
      post.flags = [];
      await post.save();
      
      res.json({ message: 'Post approved and flags cleared' });
    } else {
      // Remove the post
      await post.remove();
      res.json({ message: 'Post removed successfully' });
    }
  } catch (error) {
    console.error('Error moderating post:', error);
    res.status(500).json({ message: 'Error moderating post' });
  }
};
