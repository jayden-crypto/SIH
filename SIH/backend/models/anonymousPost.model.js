import mongoose from 'mongoose';

const anonymousPostSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },
    // User reference is optional for anonymous posts
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    isAnonymous: {
      type: Boolean,
      default: true,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
    // TODO: Add reporting and moderation system
    flags: [
      {
        reason: String,
        reportedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    // TODO: Add upvote/downvote system
    likes: {
      type: Number,
      default: 0,
    },
    comments: [
      {
        content: String,
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const AnonymousPost = mongoose.model('AnonymousPost', anonymousPostSchema);

export default AnonymousPost;
