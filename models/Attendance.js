const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
    date: { type: Date, required: true },
    morning: { type: Boolean, default: false },
    afternoon: { type: Boolean, default: false },
    extraShift: { type: Boolean, default: false },
    extraShiftPay: { type: Number, default: 0 },
}, { timestamps: true });

// Ensure one attendance per worker per day
// Store date as YYYY-MM-DD or handle carefully, best to compound index worker + date (date at 00:00:00)
// For simplicity in UI logic from frontend, we will enforce unique daily checks in the controller.

module.exports = mongoose.model('Attendance', attendanceSchema);
