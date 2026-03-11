const Payment = require('../models/Payment');

// @desc    Mark payment as paid
// @route   POST /api/payments/mark-paid
// @access  Private/Admin
const markPaid = async (req, res) => {
    try {
        const { workerId, fromDate, toDate, amount } = req.body;

        if (!workerId || !fromDate || !toDate || amount === undefined) {
            return res.status(400).json({ message: 'workerId, fromDate, toDate, and amount are required' });
        }

        const payment = await Payment.create({
            worker: workerId,
            fromDate: new Date(fromDate).setHours(0, 0, 0, 0),
            toDate: new Date(toDate).setHours(23, 59, 59, 999), // End of day
            amount,
            paidAt: new Date()
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get payments
// @route   GET /api/payments
// @access  Private (Admin or Worker)
const getPayments = async (req, res) => {
    try {
        const { workerId } = req.query;

        let query = {};

        if (req.user.role === 'worker') {
            if (!req.user.linkedWorkerId) {
                return res.status(403).json({ message: 'Profile not linked to a worker account.' });
            }
            query.worker = req.user.linkedWorkerId;
        } else if (workerId) {
            query.worker = workerId;
        }

        const payments = await Payment.find(query)
            .populate('worker', 'name workerId')
            .sort({ paidAt: -1 });

        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { markPaid, getPayments };
