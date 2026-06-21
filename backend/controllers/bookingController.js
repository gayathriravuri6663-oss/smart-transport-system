const Booking = require('../models/Booking');
const Transport = require('../models/Transport');
const Payment = require('../models/Payment');
const User = require('../models/User');
const { generateBookingId, generateTransactionId } = require('../utils/generateToken');
const { sendBookingConfirmation } = require('../utils/sendEmail');
const { generateTicketPDF } = require('../utils/generatePDF');

// @desc    Create booking
// @route   POST /api/bookings
const createBooking = async (req, res) => {
  const { transportId, passengerDetails, journeyDate } = req.body;
  const transport = await Transport.findById(transportId);
  if (!transport || !transport.isActive) {
    return res.status(404).json({ success: false, message: 'Transport not found' });
  }
  if (transport.availableSeats < passengerDetails.length) {
    return res.status(400).json({ success: false, message: 'Not enough seats available' });
  }

  const totalAmount = transport.price * passengerDetails.length;
  const booking = await Booking.create({
    bookingId: generateBookingId(),
    userId: req.user._id,
    transportId,
    passengerDetails,
    journeyDate,
    totalAmount,
    passengerCount: passengerDetails.length,
    status: 'Confirmed',
    paymentStatus: 'Pending',
  });

  res.status(201).json({ success: true, data: booking });
};

// @desc    Process payment
// @route   POST /api/bookings/:id/pay
const processPayment = async (req, res) => {
  const { paymentMethod, paymentDetails } = req.body;
  const booking = await Booking.findById(req.params.id).populate('transportId');
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }
  if (booking.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  if (booking.paymentStatus === 'Success') {
    return res.status(400).json({ success: false, message: 'Payment already completed' });
  }

  const transport = await Transport.findById(booking.transportId);
  if (transport.availableSeats < booking.passengerCount) {
    return res.status(400).json({ success: false, message: 'Seats no longer available' });
  }

  transport.availableSeats -= booking.passengerCount;
  await transport.save();

  const payment = await Payment.create({
    bookingId: booking._id,
    amount: booking.totalAmount,
    paymentMethod,
    paymentStatus: 'Success',
    transactionId: generateTransactionId(),
    paymentDetails: paymentDetails || {},
  });

  booking.paymentStatus = 'Success';
  await booking.save();

  const user = await User.findById(req.user._id);
  sendBookingConfirmation(user, booking, transport);

  const populatedBooking = await Booking.findById(booking._id)
    .populate('transportId')
    .populate('userId', 'name email phone');

  res.json({ success: true, data: { booking: populatedBooking, payment } });
};

// @desc    Get user bookings
// @route   GET /api/bookings/my
const getMyBookings = async (req, res) => {
  const { search, status, page = 1, limit = 10 } = req.query;
  const query = { userId: req.user._id };
  if (status) query.status = status;
  if (search) query.bookingId = new RegExp(search, 'i');

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('transportId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Booking.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: bookings,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  });
};

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
const getAllBookings = async (req, res) => {
  const { search, status, page = 1, limit = 10 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (search) {
    query.$or = [{ bookingId: new RegExp(search, 'i') }];
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('transportId')
      .populate('userId', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    Booking.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: bookings,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  });
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
const getBookingById = async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('transportId')
    .populate('userId', 'name email phone');
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }
  if (req.user.role !== 'admin' && booking.userId._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  res.json({ success: true, data: booking });
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
const cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }
  if (req.user.role !== 'admin' && booking.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  if (booking.status === 'Cancelled') {
    return res.status(400).json({ success: false, message: 'Booking already cancelled' });
  }

  if (booking.paymentStatus === 'Success') {
    const transport = await Transport.findById(booking.transportId);
    if (transport) {
      transport.availableSeats += booking.passengerCount;
      await transport.save();
    }
    booking.paymentStatus = 'Refunded';
  }

  booking.status = 'Cancelled';
  await booking.save();

  const populated = await Booking.findById(booking._id).populate('transportId').populate('userId', 'name email');
  res.json({ success: true, data: populated });
};

// @desc    Download ticket PDF
// @route   GET /api/bookings/:id/ticket
const downloadTicket = async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('transportId');
  if (!booking) {
    return res.status(404).json({ success: false, message: 'Booking not found' });
  }
  if (req.user.role !== 'admin' && booking.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  if (booking.paymentStatus !== 'Success') {
    return res.status(400).json({ success: false, message: 'Payment not completed' });
  }

  const user = await User.findById(booking.userId);
  const pdfBuffer = await generateTicketPDF(booking, booking.transportId, user);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=ticket-${booking.bookingId}.pdf`);
  res.send(pdfBuffer);
};

// @desc    Get recent bookings for dashboard
// @route   GET /api/bookings/recent
const getRecentBookings = async (req, res) => {
  const bookings = await Booking.find({ userId: req.user._id })
    .populate('transportId')
    .sort({ createdAt: -1 })
    .limit(5);
  res.json({ success: true, data: bookings });
};

// @desc    Get user booking stats
// @route   GET /api/bookings/stats
const getBookingStats = async (req, res) => {
  const userId = req.user._id;
  const [totalBookings, confirmed, cancelled, totalSpent] = await Promise.all([
    Booking.countDocuments({ userId }),
    Booking.countDocuments({ userId, status: 'Confirmed' }),
    Booking.countDocuments({ userId, status: 'Cancelled' }),
    Booking.aggregate([
      { $match: { userId, paymentStatus: 'Success' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);

  const byType = await Booking.aggregate([
    { $match: { userId: userId } },
    { $lookup: { from: 'transports', localField: 'transportId', foreignField: '_id', as: 'transport' } },
    { $unwind: '$transport' },
    { $group: { _id: '$transport.transportType', count: { $sum: 1 } } },
  ]);

  res.json({
    success: true,
    data: {
      totalBookings,
      confirmed,
      cancelled,
      totalSpent: totalSpent[0]?.total || 0,
      byType,
    },
  });
};

module.exports = {
  createBooking,
  processPayment,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  downloadTicket,
  getRecentBookings,
  getBookingStats,
};
