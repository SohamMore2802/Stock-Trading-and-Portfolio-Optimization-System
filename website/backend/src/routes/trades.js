const express = require('express');
const tradeController = require('../controllers/tradeController');

const router = express.Router();

router.post('/place', tradeController.placeTrade);
router.get('/', tradeController.getTrades);
router.get('/orders', tradeController.getOrders);
router.post('/cancel', tradeController.cancelOrder);

module.exports = router;
