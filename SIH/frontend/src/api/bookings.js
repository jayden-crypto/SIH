import api from './axios';

// Get all counselors
export const getCounselors = async () => {
  const response = await api.get('/counselors');
  return response.data;
};

// Get all bookings for the current user
export const getBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

// Create a new booking
export const createBooking = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

// Cancel a booking
export const cancelBooking = async (bookingId) => {
  const response = await api.delete(`/bookings/${bookingId}`);
  return response.data;
};

// Reschedule a booking
export const rescheduleBooking = async (bookingId, newDateTime) => {
  const response = await api.patch(`/bookings/${bookingId}/reschedule`, {
    dateTime: newDateTime,
  });
  return response.data;
};

// Get available time slots for a counselor on a specific date
export const getAvailableSlots = async (counselorId, date) => {
  const response = await api.get(
    `/counselors/${counselorId}/availability?date=${date.toISOString().split('T')[0]}`
  );
  return response.data;
};

// Get booking by ID
export const getBookingById = async (bookingId) => {
  const response = await api.get(`/bookings/${bookingId}`);
  return response.data;
};

// Add a note to a booking
export const addBookingNote = async (bookingId, note) => {
  const response = await api.post(`/bookings/${bookingId}/notes`, { note });
  return response.data;
};

// Get booking history for a user
export const getBookingHistory = async (userId) => {
  const response = await api.get(`/users/${userId}/booking-history`);
  return response.data;
};
