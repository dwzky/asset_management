const express = require('express');
const { allAssets, byUser, activeUsage, historyReport } = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth.middleware');
const router = express.Router();

router.use(authenticate);
router.get('/assets', allAssets);
router.get('/by-user', byUser);
router.get('/active-usage', activeUsage);
router.get('/history', historyReport);

module.exports = router;
