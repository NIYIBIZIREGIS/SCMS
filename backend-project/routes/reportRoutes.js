const express = require('express');
const router = express.Router();
const { getDashboardStats, getReport } = require('../controllers/reportController');
const auth = require('../middleware/auth');

router.get('/dashboard', auth, getDashboardStats);
router.get('/generate', auth, getReport);

module.exports = router;
