const express = require('express');
const { getStats } = require('../controllers/dashboardController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/stats', protect, adminOnly, getStats);

module.exports = router;
