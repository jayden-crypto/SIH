import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { sendMessage, getChatHistory } from '../controllers/chat.controller.js';

const router = express.Router();

// All routes are protected and require authentication
router.use(protect);

// Chat routes
router.post('/', sendMessage);
router.get('/history', getChatHistory);

export default router;
