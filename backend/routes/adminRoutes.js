const express = require('express');
const { getAnalytics, getReports } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get('/analytics', protect, admin, asyncHandler(getAnalytics));
router.get('/reports', protect, admin, asyncHandler(getReports));

module.exports = router;
