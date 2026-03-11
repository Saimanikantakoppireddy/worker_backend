const express = require('express');
const { markPaid, getPayments } = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/mark-paid', protect, adminOnly, markPaid);
router.get('/', protect, getPayments);

module.exports = router;
