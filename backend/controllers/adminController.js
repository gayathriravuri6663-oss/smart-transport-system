const User = require('../models/User');
const Booking = require('../models/Booking');
const Transport = require('../models/Transport');
const Payment = require('../models/Payment');

// @desc    Get admin dashboard analytics
// @route   GET /api/admin/analytics
const getAnalytics = async (req, res) => {
  const [totalUsers, totalBookings, revenueResult, transportTypes, monthlyStats] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Booking.countDocuments({ status: { $ne: 'Cancelled' } }),
    Payment.aggregate([
      { $match: { paymentStatus: 'Success' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Booking.aggregate([
      { $match: { status: 'Confirmed' } },
      { $lookup: { from: 'transports', localField: 'transportId', foreignField: '_id', as: 'transport' } },
      { $unwind: '$transport' },
      { $group: { _id: '$transport.transportType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Booking.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const mostBooked = transportTypes[0] || { _id: 'N/A', count: 0 };

  res.json({
    success: true,
    data: {
      totalUsers,
      totalBookings,
      revenue: revenueResult[0]?.total || 0,
      mostBookedTransport: mostBooked._id,
      mostBookedCount: mostBooked.count,
      transportTypeBreakdown: transportTypes,
      monthlyStats: monthlyStats.map((m) => ({
        month: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
        bookings: m.bookings,
        revenue: m.revenue,
      })),
    },
  });
};

// @desc    Generate booking report
// @route   GET /api/admin/reports
const getReports = async (req, res) => {
  const { startDate, endDate } = req.query;
  const query = {};
  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const bookings = await Booking.find(query)
    .populate('transportId')
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });

  const summary = {
    total: bookings.length,
    confirmed: bookings.filter((b) => b.status === 'Confirmed').length,
    cancelled: bookings.filter((b) => b.status === 'Cancelled').length,
    revenue: bookings.filter((b) => b.paymentStatus === 'Success').reduce((sum, b) => sum + b.totalAmount, 0),
  };

  res.json({ success: true, data: { bookings, summary } });
};

module.exports = { getAnalytics, getReports };
