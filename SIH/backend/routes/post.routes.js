import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { createPost, getPosts, reportPost } from '../controllers/post.controller.js';

const router = express.Router();

// Public route - get all posts
router.get('/', getPosts);

// Protected routes - require authentication
router.use(protect);
router.post('/', createPost);
router.post('/:id/report', reportPost);

export default router;
