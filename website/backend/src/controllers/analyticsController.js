const db = require('../models/database');

class AnalyticsController {
  async getPortfolioMetrics(req, res) {
    try {
      const portfolio = db.getPortfolio();
      const trades = db.getTrades();

      let totalValue = 0;
      let totalCost = 0;

      portfolio.forEach((item) => {
        totalValue += item.totalValue || 0;
        totalCost += item.quantity * item.averageCost;
      });

      const totalGainLoss = totalValue - totalCost;
      const totalReturn = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

      const allocation = {};
      portfolio.forEach((item) => {
        allocation[item.symbol] = {
          value: item.totalValue,
          percentage: totalValue > 0 ? (item.totalValue / totalValue) * 100 : 0
        };
      });

      const byPerformanceDesc = [...portfolio].sort((a, b) => (b.gainLossPercent || 0) - (a.gainLossPercent || 0));
      const byPerformanceAsc = [...portfolio].sort((a, b) => (a.gainLossPercent || 0) - (b.gainLossPercent || 0));

      res.json({
        summary: {
          totalValue: totalValue.toFixed(2),
          totalCost: totalCost.toFixed(2),
          totalGainLoss: totalGainLoss.toFixed(2),
          totalReturn: totalReturn.toFixed(2),
          numberOfHoldings: portfolio.length,
          totalTrades: trades.length
        },
        allocation,
        topPerformers: byPerformanceDesc.slice(0, 5),
        worstPerformers: byPerformanceAsc.slice(0, 5)
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTechnicalIndicators(req, res) {
    try {
      const { symbol } = req.query;

      if (!symbol) {
        return res.status(400).json({ error: 'Symbol required' });
      }

      const portfolio = db.getPortfolioItem(String(symbol).toUpperCase());

      if (!portfolio) {
        return res.status(404).json({ error: 'Symbol not found' });
      }

      const currentPrice = portfolio.currentPrice;
      const ma20 = currentPrice * 0.98;
      const ma50 = currentPrice * 0.96;
      const rsi = 55;

      res.json({
        symbol: String(symbol).toUpperCase(),
        currentPrice,
        indicators: {
          ma20: ma20.toFixed(2),
          ma50: ma50.toFixed(2),
          rsi,
          bollingerBands: {
            upper: (currentPrice * 1.05).toFixed(2),
            middle: currentPrice.toFixed(2),
            lower: (currentPrice * 0.95).toFixed(2)
          }
        },
        recommendation: currentPrice > ma20 ? 'BUY' : 'HOLD'
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getSectorAnalysis(req, res) {
    try {
      const portfolio = db.getPortfolio();
      const sectors = {};

      portfolio.forEach((item) => {
        const sector = item.sector || 'Other';
        if (!sectors[sector]) {
          sectors[sector] = { value: 0, gainLoss: 0, count: 0 };
        }
        sectors[sector].value += item.totalValue;
        sectors[sector].gainLoss += item.gainLoss;
        sectors[sector].count += 1;
      });

      const sectorData = Object.entries(sectors).map(([name, data]) => ({
        name,
        value: data.value.toFixed(2),
        gainLoss: data.gainLoss.toFixed(2),
        gainLossPercent: data.value > 0 ? ((data.gainLoss / data.value) * 100).toFixed(2) : 0,
        holdings: data.count
      }));

      res.json(sectorData);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getPriceChart(req, res) {
    try {
      const portfolio = db.getPortfolio();
      if (portfolio.length === 0) {
        return res.json([]);
      }

      const today = new Date();
      const chartData = [];
      let baseValue = portfolio.reduce((sum, item) => sum + item.totalValue, 0) || 100000;

      for (let i = 29; i >= 0; i -= 1) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        const dailyReturn = (Math.random() - 0.5) * 0.02 + 0.0005;
        baseValue *= (1 + dailyReturn);

        chartData.push({
          date: date.toISOString().split('T')[0],
          value: parseFloat(baseValue.toFixed(2)),
          return: (dailyReturn * 100).toFixed(2)
        });
      }

      res.json(chartData);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getCandlestick(req, res) {
    try {
      const days = parseInt(req.query.days, 10) || 30;
      const data = [];
      const today = new Date();

      for (let i = days - 1; i >= 0; i -= 1) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const basePrice = 150 + (Math.random() - 0.5) * 20;
        const change = (Math.random() - 0.5) * 0.05;
        const open = basePrice;
        const close = open * (1 + change);
        const high = Math.max(open, close) * 1.01;
        const low = Math.min(open, close) * 0.99;

        data.push({
          date: date.toISOString().split('T')[0],
          open: parseFloat(open.toFixed(2)),
          high: parseFloat(high.toFixed(2)),
          low: parseFloat(low.toFixed(2)),
          close: parseFloat(close.toFixed(2)),
          volume: Math.floor(Math.random() * 10000000) + 1000000
        });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getHoldingChart(req, res) {
    try {
      const { symbol } = req.query;
      const portfolioItem = db.getPortfolioItem(String(symbol).toUpperCase());
      if (!portfolioItem) {
        return res.status(404).json({ error: 'Holding not found' });
      }

      const today = new Date();
      const data = [];
      let basePrice = portfolioItem.currentPrice;

      for (let i = 29; i >= 0; i -= 1) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const change = (Math.random() - 0.5) * 0.03;
        basePrice *= (1 + change);

        data.push({
          date: date.toISOString().split('T')[0],
          price: parseFloat(basePrice.toFixed(2)),
          value: parseFloat((portfolioItem.quantity * basePrice).toFixed(2))
        });
      }

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTradesChart(req, res) {
    try {
      const trades = db.getTrades();
      if (trades.length === 0) {
        return res.json([]);
      }

      const tradePnL = trades.map((trade) => {
        const portfolioItem = db.getPortfolioItem(trade.symbol);
        if (!portfolioItem) return 0;
        const pnlPerShare = portfolioItem.currentPrice - trade.price;
        return pnlPerShare * trade.quantity * (trade.side === 'BUY' ? 1 : -1);
      });

      let cumulative = 0;
      const data = trades.map((trade, index) => {
        cumulative += tradePnL[index];
        return {
          date: trade.tradeDate.split('T')[0],
          pnl: parseFloat(cumulative.toFixed(2)),
          tradeCount: index + 1
        };
      }).slice(-30);

      res.json(data);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new AnalyticsController();
