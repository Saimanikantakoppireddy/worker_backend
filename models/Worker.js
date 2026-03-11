const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
    workerId: { type: String, unique: true },
    name: { type: String, required: true },
    baseSalary: { type: Number, required: true },
}, { timestamps: true });

// Auto-generate workerId
workerSchema.pre('save', async function (next) {
    if (this.isNew && !this.workerId) {
        try {
            // Find the worker with the highest workerId
            const lastWorker = await mongoose.model('Worker').findOne({}, {}, { sort: { 'workerId': -1 } });

            let nextNum = 8501;
            if (lastWorker && lastWorker.workerId) {
                // Extract number from "ltw8501"
                const lastNum = parseInt(lastWorker.workerId.replace('ltw', ''), 10);
                if (!isNaN(lastNum)) {
                    nextNum = lastNum + 1;
                }
            }
            this.workerId = `ltw${nextNum}`;
            next();
        } catch (error) {
            next(error);
        }
    } else {
        next();
    }
});

module.exports = mongoose.model('Worker', workerSchema);
