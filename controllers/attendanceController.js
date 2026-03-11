const Attendance = require('../models/Attendance');

// @desc    Mark attendance
// @route   POST /api/attendance/mark
// @access  Private/Admin
const markAttendance = async (req, res) => {
    try {
        const { workerId, date, morning, afternoon, extraShift, extraShiftPay } = req.body;

        // We expect workerId to be the _id of the worker from MongoDB
        const attendanceDate = new Date(date).setHours(0, 0, 0, 0);

        // Check if attendance already exists for this date
        let attendance = await Attendance.findOne({ worker: workerId, date: attendanceDate });

        if (attendance) {
            // Update existing
            attendance.morning = morning;
            attendance.afternoon = afternoon;
            attendance.extraShift = extraShift;
            attendance.extraShiftPay = extraShiftPay;
            await attendance.save();
        } else {
            // Create new
            attendance = await Attendance.create({
                worker: workerId,
                date: attendanceDate,
                morning,
                afternoon,
                extraShift,
                extraShiftPay
            });
        }

        res.status(200).json(attendance);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private (Admin or Worker)
const getAttendance = async (req, res) => {
    try {
        const { workerId, from, to } = req.query;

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

        // Date filters
        if (from || to) {
            query.date = {};
            if (from) query.date.$gte = new Date(from).setHours(0, 0, 0, 0);
            if (to) query.date.$lte = new Date(to).setHours(23, 59, 59, 999);
        }

        const attendanceRecords = await Attendance.find(query).populate('worker', 'name workerId baseSalary').sort({ date: -1 });

        res.json(attendanceRecords);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { markAttendance, getAttendance };
