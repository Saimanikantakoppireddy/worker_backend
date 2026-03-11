const express = require('express');
const { calculateSalary } = require('../controllers/salaryController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/calculate', protect, calculateSalary);

module.exports = router;
