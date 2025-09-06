import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { logMood, getMoodHistory, getMoodStats } from '../controllers/mood.controller.js';

const router = express.Router();

// All routes are protected and require authentication
router.use(protect);

// Mood logging and tracking routes
router.post('/', logMood);
router.get('/history', getMoodHistory);
router.get('/stats', getMoodStats);

export default router;
