const Worker = require('../models/Worker');
const Attendance = require('../models/Attendance');
const Borrow = require('../models/Borrow');
const Payment = require('../models/Payment');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private/Admin
const getStats = async (req, res) => {
    try {
        const workers = await Worker.find({});
        const totalWorkers = workers.length;

        const attendances = await Attendance.find({}).populate('worker', 'baseSalary');
        const borrows = await Borrow.find({});
        const payments = await Payment.find({});

        let totalPaidSalary = 0;
        payments.forEach(p => { totalPaidSalary += p.amount; });

        // Calculate total gross ever earned
        let totalGrossEarned = 0;
        attendances.forEach(a => {
            if (a.worker) {
                if (a.morning || a.afternoon) {
                    totalGrossEarned += a.worker.baseSalary;
                }
                if (a.extraShift) {
                    totalGrossEarned += a.extraShiftPay;
                }
            }
        });

        let totalBorrows = 0;
        borrows.forEach(b => { totalBorrows += b.amount; });

        let totalPendingSalary = totalGrossEarned - totalBorrows - totalPaidSalary;
        if (totalPendingSalary < 0) totalPendingSalary = 0;

        // To find unpaidWorkersCount, we need per-worker pending
        let workerPendingMap = {};
        workers.forEach(w => {
            workerPendingMap[w._id.toString()] = { earned: 0, borrowed: 0, paid: 0 };
        });

        attendances.forEach(a => {
            if (a.worker) {
                let amt = 0;
                if (a.morning || a.afternoon) amt += a.worker.baseSalary;
                if (a.extraShift) amt += a.extraShiftPay;
                if (workerPendingMap[a.worker._id.toString()]) {
                    workerPendingMap[a.worker._id.toString()].earned += amt;
                }
            }
        });

        borrows.forEach(b => {
            if (workerPendingMap[b.worker.toString()]) {
                workerPendingMap[b.worker.toString()].borrowed += b.amount;
            }
        });

        payments.forEach(p => {
            if (workerPendingMap[p.worker.toString()]) {
                workerPendingMap[p.worker.toString()].paid += p.amount;
            }
        });

        let unpaidWorkersCount = 0;
        for (const key in workerPendingMap) {
            const stats = workerPendingMap[key];
            const pending = stats.earned - stats.borrowed - stats.paid;
            if (pending > 0) {
                unpaidWorkersCount++;
            }
        }

        res.json({
            totalWorkers,
            totalPaidSalary,
            totalPendingSalary,
            unpaidWorkersCount
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getStats };
