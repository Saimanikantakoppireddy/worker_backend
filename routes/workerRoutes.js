const express = require('express');
const { getWorkers, addWorker, deleteWorker, linkWorkerProfile } = require('../controllers/workerController');
const { protect } = require('../middlewares/authMiddleware');
const { adminOnly, workerOnly } = require('../middlewares/roleMiddleware');

const router = express.Router();

router.route('/')
    .get(protect, adminOnly, getWorkers)
    .post(protect, adminOnly, addWorker);

router.route('/:id')
    .delete(protect, adminOnly, deleteWorker);

router.post('/link', protect, workerOnly, linkWorkerProfile);

module.exports = router;
