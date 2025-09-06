import AnonymousPost from '../models/anonymousPost.model.js';

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  try {
    const { content, isAnonymous = true } = req.body;
    
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Post content is required' });
    }

    const post = await AnonymousPost.create({
      content,
      user: isAnonymous ? null : req.user._id,
      isAnonymous,
    });

    res.status(201).json({
      message: 'Post created successfully',
      post: {
        _id: post._id,
        content: post.content,
        isAnonymous: post.isAnonymous,
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    console.error('Error creating post:', error);
    res.status(500).json({ message: 'Error creating post' });
  }
};

// @desc    Get all posts (paginated)
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get total count for pagination
    const total = await AnonymousPost.countDocuments({ isFlagged: false });
    
    // Get paginated posts (excluding flagged posts for regular users)
    const posts = await AnonymousPost.find({ isFlagged: false })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-flags -__v');

    res.json({
      total,
      page,
      totalPages: Math.ceil(total / limit),
      results: posts,
    });
  } catch (error) {
    console.error('Error fetching posts:', error);
    res.status(500).json({ message: 'Error fetching posts' });
  }
};

// @desc    Report a post
// @route   POST /api/posts/:id/report
// @access  Private
export const reportPost = async (req, res) => {
  try {
    const { reason } = req.body;
    const { id } = req.params;

    const post = await AnonymousPost.findById(id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user already reported this post
    const alreadyReported = post.flags.some(
      flag => flag.reportedBy.toString() === req.user._id.toString()
    );

    if (alreadyReported) {
      return res.status(400).json({ message: 'You have already reported this post' });
    }

    // Add report
    post.flags.push({
      reason: reason || 'Inappropriate content',
      reportedBy: req.user._id,
    });

    // Mark as flagged if reports exceed threshold (e.g., 3 reports)
    if (post.flags.length >= 3) {
      post.isFlagged = true;
    }

    await post.save();

    res.json({ message: 'Post reported successfully' });
  } catch (error) {
    console.error('Error reporting post:', error);
    res.status(500).json({ message: 'Error reporting post' });
  }
};
