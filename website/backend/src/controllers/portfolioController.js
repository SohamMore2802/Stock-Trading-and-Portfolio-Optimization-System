const { v4: uuidv4 } = require('uuid');
const db = require('../models/database');

class PortfolioController {
  async getPortfolio(req, res) {
    try {
      const portfolio = db.getPortfolio();

      let totalValue = 0;
      let totalCost = 0;

      portfolio.forEach(item => {
        totalValue += item.totalValue || 0;
        totalCost += item.quantity * item.averageCost;
      });

      const totalGainLoss = totalValue - totalCost;
      const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

      res.json({
        holdings: portfolio,
        summary: {
          totalValue,
          totalCost,
          totalGainLoss,
          totalGainLossPercent: totalGainLossPercent.toFixed(2),
          numberOfHoldings: portfolio.length
        }
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async addPosition(req, res) {
    try {
      const { symbol, quantity, price, sector = 'Technology' } = req.body;

      if (!symbol || quantity <= 0 || price <= 0) {
        return res.status(400).json({ error: 'Invalid input parameters' });
      }

      const existing = db.getPortfolioItem(symbol);

      if (existing) {
        const newQuantity = existing.quantity + quantity;
        const newAverageCost = (existing.averageCost * existing.quantity + price * quantity) / newQuantity;
        existing.quantity = newQuantity;
        existing.averageCost = newAverageCost;
        existing.currentPrice = price;
        existing.totalValue = newQuantity * price;
        existing.gainLoss = existing.totalValue - (newQuantity * newAverageCost);
        existing.gainLossPercent = (existing.gainLoss / (newQuantity * newAverageCost)) * 100;
        existing.lastUpdated = new Date().toISOString();
        db.saveData();
      } else {
        db.addToPortfolio(symbol, quantity, price, sector);
      }

      res.json({ message: 'Position added successfully', symbol, quantity });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async removePosition(req, res) {
    try {
      const { symbol, quantity } = req.body;

      if (!symbol || quantity <= 0) {
        return res.status(400).json({ error: 'Invalid input parameters' });
      }

      const existing = db.getPortfolioItem(symbol);

      if (!existing) {
        return res.status(404).json({ error: 'Position not found' });
      }

      if (existing.quantity < quantity) {
        return res.status(400).json({ error: 'Insufficient quantity' });
      }

      if (existing.quantity === quantity) {
        db.removeFromPortfolio(symbol);
      } else {
        const newQuantity = existing.quantity - quantity;
        existing.quantity = newQuantity;
        existing.totalValue = newQuantity * existing.currentPrice;
        existing.gainLoss = existing.totalValue - (newQuantity * existing.averageCost);
        existing.gainLossPercent = (existing.gainLoss / (newQuantity * existing.averageCost)) * 100;
        existing.lastUpdated = new Date().toISOString();
        db.saveData();
      }

      res.json({ message: 'Position removed successfully', symbol, quantity });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updatePrices(req, res) {
    try {
      const { prices } = req.body;

      for (const item of prices) {
        db.updatePortfolioPrice(item.symbol, item.price);
      }

      res.json({ message: 'Prices updated successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new PortfolioController();
