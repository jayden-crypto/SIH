import Booking from '../models/booking.model.js';
import User from '../models/user.model.js';

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
  try {
    const { counselorId, dateTime, notes } = req.body;
    
    // Validate input
    if (!counselorId || !dateTime) {
      return res.status(400).json({ message: 'Counselor ID and date/time are required' });
    }

    // Check if counselor exists and is actually a counselor
    const counselor = await User.findOne({ 
      _id: counselorId, 
      role: 'counselor' 
    });

    if (!counselor) {
      return res.status(404).json({ message: 'Counselor not found' });
    }

    // Check if the selected time slot is available
    const existingBooking = await Booking.findOne({
      counselor: counselorId,
      dateTime: new Date(dateTime),
      status: { $ne: 'cancelled' },
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'This time slot is already booked' });
    }

    // Create the booking
    const booking = await Booking.create({
      student: req.user._id,
      counselor: counselorId,
      dateTime: new Date(dateTime),
      notes,
    });

    res.status(201).json({
      message: 'Booking created successfully',
      booking,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ message: 'Error creating booking' });
  }
};

// @desc    Get user's bookings
// @route   GET /api/bookings
// @access  Private
export const getUserBookings = async (req, res) => {
  try {
    const { type = 'upcoming' } = req.query;
    const now = new Date();
    
    let query = {
      $or: [
        { student: req.user._id },
        { counselor: req.user._id },
      ],
    };

    // Filter by booking status
    if (type === 'upcoming') {
      query.dateTime = { $gte: now };
      query.status = { $ne: 'cancelled' };
    } else if (type === 'past') {
      query.dateTime = { $lt: now };
    } else if (type === 'cancelled') {
      query.status = 'cancelled';
    }

    const bookings = await Booking.find(query)
      .populate('student', 'username email')
      .populate('counselor', 'username email')
      .sort({ dateTime: 1 });

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ message: 'Error fetching bookings' });
  }
};

// @desc    Update booking status
// @route   PATCH /api/bookings/:id/status
// @access  Private
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const booking = await Booking.findById(id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user has permission to update this booking
    if (
      booking.student.toString() !== req.user._id.toString() &&
      booking.counselor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Not authorized to update this booking' });
    }

    // Update status
    booking.status = status;
    await booking.save();

    res.json({
      message: `Booking ${status} successfully`,
      booking,
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ message: 'Error updating booking status' });
  }
};
