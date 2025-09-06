import express from 'express';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { 
  getDashboardStats, 
  getFlaggedPosts, 
  moderatePost 
} from '../controllers/admin.controller.js';

const router = express.Router();

// All routes are protected and require admin privileges
router.use(protect);
router.use(authorize('admin'));

// Admin routes
router.get('/stats', getDashboardStats);
router.get('/moderation', getFlaggedPosts);
router.patch('/moderation/:id', moderatePost);

export default router;
