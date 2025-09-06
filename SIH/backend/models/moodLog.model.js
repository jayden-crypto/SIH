import mongoose from 'mongoose';

const moodLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // TODO: Implement encryption for text content
    text: {
      type: String,
      required: true,
    },
    sentiment: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
    },
    // TODO: Add more fields as needed (e.g., mood tags, intensity)
  },
  {
    timestamps: true,
  }
);

// TODO: Add pre-save hook for sentiment analysis

const MoodLog = mongoose.model('MoodLog', moodLogSchema);

export default MoodLog;
