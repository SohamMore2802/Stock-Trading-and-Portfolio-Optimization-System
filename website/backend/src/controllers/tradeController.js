const db = require('../models/database');

class TradeController {
  async placeTrade(req, res) {
    try {
      const { symbol, side, quantity, price, orderType, sector = 'Technology' } = req.body;

      if (!symbol || !side || quantity <= 0 || price <= 0 || !orderType) {
        return res.status(400).json({ error: 'Invalid trade parameters' });
      }

      const normalizedSymbol = symbol.toUpperCase();
      const normalizedQuantity = Number(quantity);
      const normalizedPrice = Number(price);
      const normalizedSide = String(side).toUpperCase();

      const trade = db.addTrade(normalizedSymbol, normalizedSide, normalizedQuantity, normalizedPrice, orderType);
      const order = db.addOrder(normalizedSymbol, normalizedSide, normalizedQuantity, normalizedPrice, orderType);
      order.status = 'FILLED';

      const existing = db.getPortfolioItem(normalizedSymbol);
      if (normalizedSide === 'BUY') {
        if (existing) {
          const newQuantity = existing.quantity + normalizedQuantity;
          const newAverageCost = ((existing.averageCost * existing.quantity) + (normalizedPrice * normalizedQuantity)) / newQuantity;
          existing.quantity = newQuantity;
          existing.averageCost = newAverageCost;
          existing.currentPrice = normalizedPrice;
          existing.totalValue = newQuantity * normalizedPrice;
          existing.gainLoss = (normalizedPrice - newAverageCost) * newQuantity;
          existing.gainLossPercent = newAverageCost > 0 ? ((normalizedPrice - newAverageCost) / newAverageCost) * 100 : 0;
          existing.lastUpdated = new Date().toISOString();
        } else {
          db.addToPortfolio(normalizedSymbol, normalizedQuantity, normalizedPrice, sector);
        }
      } else if (existing) {
        if (existing.quantity <= normalizedQuantity) {
          db.removeFromPortfolio(normalizedSymbol);
        } else {
          existing.quantity -= normalizedQuantity;
          existing.currentPrice = normalizedPrice;
          existing.totalValue = existing.quantity * normalizedPrice;
          existing.gainLoss = (normalizedPrice - existing.averageCost) * existing.quantity;
          existing.gainLossPercent = existing.averageCost > 0 ? ((normalizedPrice - existing.averageCost) / existing.averageCost) * 100 : 0;
          existing.lastUpdated = new Date().toISOString();
        }
      }

      db.saveData();

      res.json({
        message: 'Trade executed successfully',
        trade,
        order
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTrades(req, res) {
    try {
      const { symbol } = req.query;
      let trades = db.getTrades();

      if (symbol) {
        trades = trades.filter((trade) => trade.symbol === String(symbol).toUpperCase());
      }

      res.json(trades.slice(0, 100));
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOrders(req, res) {
    try {
      const orders = db.getOrders();
      res.json(Array.isArray(orders) ? orders.slice(0, 50) : []);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async cancelOrder(req, res) {
    try {
      const { orderId } = req.body;

      if (!orderId) {
        return res.status(400).json({ error: 'Order ID required' });
      }

      const order = db.getOrders().find((entry) => entry.id === orderId);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }

      db.cancelOrder(orderId);
      res.json({ message: 'Order cancelled successfully', orderId });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new TradeController();
