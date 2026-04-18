const db = require('../models/database');

class OptimizationController {
  async getRebalancingAdvice(req, res) {
    try {
      const portfolio = db.getPortfolio();
      const totalValue = portfolio.reduce((sum, p) => sum + p.totalValue, 0);

      if (totalValue === 0) {
        return res.json({ advice: [], target: 0 });
      }

      const advice = portfolio.map(p => {
        const currentWeight = (p.totalValue / totalValue) * 100;
        const targetWeight = (1 / portfolio.length) * 100;

        return {
          symbol: p.symbol,
          currentValue: p.totalValue.toFixed(2),
          currentWeight: currentWeight.toFixed(2),
          targetWeight: targetWeight.toFixed(2),
          action: Math.abs(currentWeight - targetWeight) > 5 ? (currentWeight > targetWeight ? 'REDUCE' : 'INCREASE') : 'HOLD'
        };
      });

      res.json({ advice, timestamp: new Date() });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getOptimalAllocation(req, res) {
    try {
      const portfolio = db.getPortfolio();
      const totalValue = portfolio.reduce((sum, p) => sum + p.totalValue, 0);

      if (portfolio.length === 0) {
        return res.json({ allocation: [] });
      }

      const allocation = portfolio.map(p => ({
        symbol: p.symbol,
        currentAllocation: totalValue > 0 ? ((p.totalValue / totalValue) * 100).toFixed(2) : 0,
        recommendedAllocation: (100 / portfolio.length).toFixed(2)
      }));

      res.json({ allocation });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getRiskMetrics(req, res) {
    try {
      const portfolio = db.getPortfolio();
      const totalValue = portfolio.reduce((sum, p) => sum + p.totalValue, 0);
      const totalExposure = totalValue;
      const leverage = totalExposure > 0 ? totalExposure / 100000 : 0;

      res.json({
        totalExposure: totalExposure.toFixed(2),
        leverage: leverage.toFixed(2),
        portfolioValue: totalValue.toFixed(2),
        riskLevel: leverage < 1 ? 'LOW' : leverage < 3 ? 'MEDIUM' : 'HIGH'
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new OptimizationController();
