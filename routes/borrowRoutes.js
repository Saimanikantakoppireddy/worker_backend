const express = require('express');
const { addBorrow, getBorrows } = require('../controllers/borrowController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.post('/', protect, adminOnly, addBorrow);
router.get('/', protect, getBorrows);

module.exports = router;
