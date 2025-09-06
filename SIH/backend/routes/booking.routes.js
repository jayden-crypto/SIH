import express from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { 
  createBooking, 
  getUserBookings, 
  updateBookingStatus 
} from '../controllers/booking.controller.js';

const router = express.Router();

// All routes are protected and require authentication
router.use(protect);

// Booking routes
router.post('/', createBooking);
router.get('/', getUserBookings);
router.patch('/:id/status', updateBookingStatus);

export default router;
