const Worker = require('../models/Worker');
const User = require('../models/User');

// @desc    Get all workers
// @route   GET /api/workers
// @access  Private/Admin
const getWorkers = async (req, res) => {
    try {
        const workers = await Worker.find({}).sort({ createdAt: -1 });
        res.json(workers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a worker
// @route   POST /api/workers
// @access  Private/Admin
const addWorker = async (req, res) => {
    try {
        const { name, baseSalary } = req.body;

        if (!name || baseSalary === undefined) {
            return res.status(400).json({ message: 'Name and base salary are required' });
        }

        const worker = await Worker.create({
            name,
            baseSalary
        });

        res.status(201).json(worker);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a worker
// @route   DELETE /api/workers/:id
// @access  Private/Admin
const deleteWorker = async (req, res) => {
    try {
        const worker = await Worker.findById(req.params.id);

        if (worker) {
            await Worker.deleteOne({ _id: worker._id });
            // You might also want to nullify linkedWorkerId in Users here, or cascade delete attendance/borrows
            // But for simplicity, we'll just delete the worker
            await User.updateMany({ linkedWorkerId: worker._id }, { $set: { linkedWorkerId: null } });
            res.json({ message: 'Worker removed' });
        } else {
            res.status(404).json({ message: 'Worker not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Link user account to worker profile
// @route   POST /api/workers/link
// @access  Private/Worker
const linkWorkerProfile = async (req, res) => {
    try {
        const { workerId, name } = req.body;

        // Find the worker by workerId (case-insensitive just in case, though workerId is lowercase)
        const worker = await Worker.findOne({ workerId: workerId.toLowerCase() });

        if (!worker) {
            return res.status(404).json({ message: 'Worker ID not found.' });
        }

        // Check name matches (case-insensitive check)
        if (worker.name.toLowerCase() !== name.toLowerCase()) {
            return res.status(400).json({ message: 'Worker name does not match our records.' });
        }

        // Assign worker._id to the user
        const user = await User.findById(req.user._id);
        user.linkedWorkerId = worker._id;
        await user.save();

        res.json({ message: 'Profile linked successfully', linkedWorkerId: worker._id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getWorkers,
    addWorker,
    deleteWorker,
    linkWorkerProfile
};
