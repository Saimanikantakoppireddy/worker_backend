const express = require('express');
const { markAttendance, getAttendance } = require('../controllers/attendanceController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/mark', protect, adminOnly, markAttendance);
router.get('/', protect, getAttendance);

module.exports = router;
