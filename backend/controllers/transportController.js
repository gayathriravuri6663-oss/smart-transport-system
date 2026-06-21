const Transport = require('../models/Transport');

// @desc    Search transports
// @route   GET /api/transports/search
const searchTransports = async (req, res) => {
  const { source, destination, transportType, travelDate, passengers, sortBy, page = 1, limit = 10 } = req.query;
  const query = { isActive: true, availableSeats: { $gt: 0 } };

  if (source) query.source = new RegExp(source, 'i');
  if (destination) query.destination = new RegExp(destination, 'i');
  if (transportType) query.transportType = transportType;
  if (travelDate) {
    const date = new Date(travelDate);
    const nextDay = new Date(date);
    nextDay.setDate(nextDay.getDate() + 1);
    query.travelDate = { $gte: date, $lt: nextDay };
  }
  if (passengers) query.availableSeats = { $gte: parseInt(passengers) };

  let sort = { price: 1 };
  if (sortBy === 'price_desc') sort = { price: -1 };
  if (sortBy === 'duration') sort = { duration: 1 };
  if (sortBy === 'departure') sort = { departureTime: 1 };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [transports, total] = await Promise.all([
    Transport.find(query).sort(sort).skip(skip).limit(parseInt(limit)),
    Transport.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: transports,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit)),
    },
  });
};

// @desc    Get all transports (admin)
// @route   GET /api/transports
const getTransports = async (req, res) => {
  const { page = 1, limit = 10, search, transportType } = req.query;
  const query = {};
  if (search) {
    query.$or = [
      { name: new RegExp(search, 'i') },
      { source: new RegExp(search, 'i') },
      { destination: new RegExp(search, 'i') },
    ];
  }
  if (transportType) query.transportType = transportType;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [transports, total] = await Promise.all([
    Transport.find(query).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    Transport.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: transports,
    pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
  });
};

// @desc    Get single transport
// @route   GET /api/transports/:id
const getTransportById = async (req, res) => {
  const transport = await Transport.findById(req.params.id);
  if (!transport) {
    return res.status(404).json({ success: false, message: 'Transport not found' });
  }
  res.json({ success: true, data: transport });
};

// @desc    Create transport (admin)
// @route   POST /api/transports
const createTransport = async (req, res) => {
  const transport = await Transport.create(req.body);
  res.status(201).json({ success: true, data: transport });
};

// @desc    Update transport (admin)
// @route   PUT /api/transports/:id
const updateTransport = async (req, res) => {
  const transport = await Transport.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!transport) {
    return res.status(404).json({ success: false, message: 'Transport not found' });
  }
  res.json({ success: true, data: transport });
};

// @desc    Delete transport (admin)
// @route   DELETE /api/transports/:id
const deleteTransport = async (req, res) => {
  const transport = await Transport.findByIdAndDelete(req.params.id);
  if (!transport) {
    return res.status(404).json({ success: false, message: 'Transport not found' });
  }
  res.json({ success: true, message: 'Transport deleted' });
};

// @desc    Get transport types with counts
// @route   GET /api/transports/categories
const getCategories = async (req, res) => {
  const categories = await Transport.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: '$transportType', count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
  res.json({ success: true, data: categories });
};

module.exports = {
  searchTransports,
  getTransports,
  getTransportById,
  createTransport,
  updateTransport,
  deleteTransport,
  getCategories,
};
