const Borrow = require('../models/Borrow');

// @desc    Add a borrow record
// @route   POST /api/borrows
// @access  Private/Admin
const addBorrow = async (req, res) => {
    try {
        const { workerId, amount, reason, date } = req.body;

        const borrowDate = date ? new Date(date) : Date.now();

        const borrow = await Borrow.create({
            worker: workerId,
            amount,
            reason,
            date: borrowDate
        });

        res.status(201).json(borrow);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get borrows
// @route   GET /api/borrows
// @access  Private (Admin or Worker)
const getBorrows = async (req, res) => {
    try {
        const { workerId } = req.query;

        let query = {};

        // Role-based access control
        if (req.user.role === 'worker') {
            if (!req.user.linkedWorkerId) {
                return res.status(403).json({ message: 'Profile not linked to a worker account.' });
            }
            query.worker = req.user.linkedWorkerId;
        } else if (workerId) {
            query.worker = workerId;
        }

        const borrows = await Borrow.find(query).populate('worker', 'name workerId').sort({ date: -1 });

        res.json(borrows);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addBorrow, getBorrows };
