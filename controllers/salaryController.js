const Attendance = require('../models/Attendance');
const Borrow = require('../models/Borrow');
const Payment = require('../models/Payment');
const Worker = require('../models/Worker');

// @desc    Calculate Salary
// @route   GET /api/salary/calculate
// @access  Private (Admin or Worker)
const calculateSalary = async (req, res) => {
    try {
        const { workerId, from, to } = req.query;

        if (!workerId || !from || !to) {
            return res.status(400).json({ message: 'workerId, from, and to are required' });
        }

        // Role check for worker
        if (req.user.role === 'worker') {
            if (req.user.linkedWorkerId.toString() !== workerId) {
                return res.status(403).json({ message: 'Cannot calculate salary for another worker' });
            }
        }

        const worker = await Worker.findById(workerId);
        if (!worker) {
            return res.status(404).json({ message: 'Worker not found' });
        }

        const fromDate = new Date(from).setHours(0, 0, 0, 0);
        const toDate = new Date(to).setHours(23, 59, 59, 999);

        // Fetch all payments for this worker to exclude already paid dates
        const payments = await Payment.find({ worker: workerId });

        // Fetch attendances in range
        const attendances = await Attendance.find({
            worker: workerId,
            date: { $gte: fromDate, $lte: toDate }
        });

        // Fetch borrows in range
        const borrows = await Borrow.find({
            worker: workerId,
            date: { $gte: fromDate, $lte: toDate }
        });

        // Filter out records that overlap with any paid period
        // Date comparison helper
        const isPaid = (date) => {
            const d = new Date(date).getTime();
            return payments.some(p => {
                const pFrom = new Date(p.fromDate).getTime();
                const pTo = new Date(p.toDate).setHours(23, 59, 59, 999); // ensure end of day
                return d >= pFrom && d <= pTo;
            });
        };

        const validAttendances = attendances.filter(a => !isPaid(a.date));
        const validBorrows = borrows.filter(b => !isPaid(b.date));

        // Calculate
        let grossSalary = 0;
        let extraShiftTotal = 0;
        let borrowTotal = 0;

        validAttendances.forEach(a => {
            // Base salary comes from presence
            // Full say if morning and afternoon? Assuming 1 per day for our logic, 
            // or half if only one? Let's just give baseSalary if they attended either
            if (a.morning || a.afternoon) {
                grossSalary += worker.baseSalary;
            }
            if (a.extraShift) {
                extraShiftTotal += a.extraShiftPay;
            }
        });

        validBorrows.forEach(b => {
            borrowTotal += b.amount;
        });

        const netPayable = grossSalary + extraShiftTotal - borrowTotal;

        res.json({
            workerId,
            from,
            to,
            grossSalary,
            extraShiftTotal,
            borrowTotal,
            netPayable
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { calculateSalary };
