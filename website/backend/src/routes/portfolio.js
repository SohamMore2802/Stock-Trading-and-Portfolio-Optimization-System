const express = require('express');
const portfolioController = require('../controllers/portfolioController');

const router = express.Router();

router.get('/', portfolioController.getPortfolio);
router.post('/add', portfolioController.addPosition);
router.post('/remove', portfolioController.removePosition);
router.post('/update-prices', portfolioController.updatePrices);

module.exports = router;
