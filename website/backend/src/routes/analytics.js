const express = require('express');
const analyticsController = require('../controllers/analyticsController');

const router = express.Router();

router.get('/metrics', analyticsController.getPortfolioMetrics);
router.get('/indicators', analyticsController.getTechnicalIndicators);
router.get('/sector', analyticsController.getSectorAnalysis);
router.get('/chart', analyticsController.getPriceChart);
router.get('/candlestick', analyticsController.getCandlestick);
router.get('/holding-chart', analyticsController.getHoldingChart);
router.get('/trades-chart', analyticsController.getTradesChart);

module.exports = router;
