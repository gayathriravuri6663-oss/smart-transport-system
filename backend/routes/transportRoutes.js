const express = require('express');
const {
  searchTransports,
  getTransports,
  getTransportById,
  createTransport,
  updateTransport,
  deleteTransport,
  getCategories,
} = require('../controllers/transportController');
const { protect, admin } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/search', asyncHandler(searchTransports));
router.get('/categories', asyncHandler(getCategories));
router.get('/:id', asyncHandler(getTransportById));
router.get('/', protect, admin, asyncHandler(getTransports));
router.post('/', protect, admin, asyncHandler(createTransport));
router.put('/:id', protect, admin, asyncHandler(updateTransport));
router.delete('/:id', protect, admin, asyncHandler(deleteTransport));

module.exports = router;
