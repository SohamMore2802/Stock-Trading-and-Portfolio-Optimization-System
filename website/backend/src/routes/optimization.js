const express = require('express');
const optimizationController = require('../controllers/optimizationController');

const router = express.Router();

router.get('/rebalance', optimizationController.getRebalancingAdvice);
router.get('/allocation', optimizationController.getOptimalAllocation);
router.get('/risk', optimizationController.getRiskMetrics);

module.exports = router;
