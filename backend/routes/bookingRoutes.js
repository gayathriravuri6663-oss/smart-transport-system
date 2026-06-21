const express = require('express');
const {
  createBooking,
  processPayment,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  downloadTicket,
  getRecentBookings,
  getBookingStats,
} = require('../controllers/bookingController');
const { protect, admin } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/recent', protect, asyncHandler(getRecentBookings));
router.get('/stats', protect, asyncHandler(getBookingStats));
router.get('/my', protect, asyncHandler(getMyBookings));
router.get('/', protect, admin, asyncHandler(getAllBookings));
router.get('/:id/ticket', protect, asyncHandler(downloadTicket));
router.get('/:id', protect, asyncHandler(getBookingById));
router.post('/', protect, asyncHandler(createBooking));
router.post('/:id/pay', protect, asyncHandler(processPayment));
router.put('/:id/cancel', protect, asyncHandler(cancelBooking));

module.exports = router;
