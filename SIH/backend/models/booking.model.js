import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    counselor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    dateTime: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number, // in minutes
      default: 60,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    notes: {
      type: String,
      trim: true,
    },
    // TODO: Add meeting link/video call integration
    meetingLink: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster querying
bookingSchema.index({ counselor: 1, dateTime: 1 });
bookingSchema.index({ student: 1, dateTime: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
