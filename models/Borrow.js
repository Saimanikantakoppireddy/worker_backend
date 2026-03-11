const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema({
    worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
    amount: { type: Number, required: true },
    reason: { type: String, default: '' },
    date: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Borrow', borrowSchema);
