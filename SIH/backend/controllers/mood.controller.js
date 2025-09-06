import MoodLog from '../models/moodLog.model.js';

// @desc    Log a mood entry
// @route   POST /api/mood
// @access  Private
export const logMood = async (req, res) => {
  try {
    const { text } = req.body;
    
    // TODO: Implement proper sentiment analysis
    // This is a placeholder - in a real app, use a proper sentiment analysis library
    const sentiment = text.toLowerCase().includes('happy') ? 'positive' : 
                     (text.toLowerCase().includes('sad') ? 'negative' : 'neutral');
    
    const moodLog = await MoodLog.create({
      user: req.user._id,
      text,
      sentiment,
    });

    // Update user's garden points and last mood log
    req.user.gardenPoints += 5; // Add points for logging
    req.user.lastMoodLog = new Date();
    await req.user.save();

    res.status(201).json({
      message: 'Mood logged successfully',
      gardenPoints: req.user.gardenPoints,
      moodLog,
    });
  } catch (error) {
    console.error('Error logging mood:', error);
    res.status(500).json({ message: 'Error logging mood' });
  }
};

// @desc    Get user's mood history
// @route   GET /api/mood/history
// @access  Private
export const getMoodHistory = async (req, res) => {
  try {
    const moodHistory = await MoodLog.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30); // Get last 30 entries

    res.json(moodHistory);
  } catch (error) {
    console.error('Error fetching mood history:', error);
    res.status(500).json({ message: 'Error fetching mood history' });
  }
};

// @desc    Get mood statistics
// @route   GET /api/mood/stats
// @access  Private
export const getMoodStats = async (req, res) => {
  try {
    // This is a placeholder - implement real statistics
    const stats = {
      totalEntries: await MoodLog.countDocuments({ user: req.user._id }),
      lastWeek: {
        positive: 3,
        neutral: 2,
        negative: 1,
      },
      streak: 5, // Current streak in days
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching mood stats:', error);
    res.status(500).json({ message: 'Error fetching mood statistics' });
  }
};
