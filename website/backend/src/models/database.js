const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'trading.json');

function createDefaultData() {
  const now = new Date().toISOString();

  const portfolio = [
    {
      id: uuidv4(),
      symbol: 'AAPL',
      quantity: 25,
      averageCost: 176.4,
      currentPrice: 182.43,
      totalValue: 25 * 182.43,
      gainLoss: (182.43 - 176.4) * 25,
      gainLossPercent: ((182.43 - 176.4) / 176.4) * 100,
      sector: 'Technology',
      dateAdded: now,
      lastUpdated: now
    },
    {
      id: uuidv4(),
      symbol: 'MSFT',
      quantity: 12,
      averageCost: 365.2,
      currentPrice: 378.91,
      totalValue: 12 * 378.91,
      gainLoss: (378.91 - 365.2) * 12,
      gainLossPercent: ((378.91 - 365.2) / 365.2) * 100,
      sector: 'Technology',
      dateAdded: now,
      lastUpdated: now
    },
    {
      id: uuidv4(),
      symbol: 'JPM',
      quantity: 18,
      averageCost: 188.0,
      currentPrice: 196.42,
      totalValue: 18 * 196.42,
      gainLoss: (196.42 - 188.0) * 18,
      gainLossPercent: ((196.42 - 188.0) / 188.0) * 100,
      sector: 'Financials',
      dateAdded: now,
      lastUpdated: now
    }
  ];

  const trades = [
    {
      id: uuidv4(),
      symbol: 'AAPL',
      side: 'BUY',
      quantity: 25,
      price: 176.4,
      totalValue: 4410,
      tradeDate: now,
      orderType: 'MARKET',
      status: 'FILLED'
    },
    {
      id: uuidv4(),
      symbol: 'MSFT',
      side: 'BUY',
      quantity: 12,
      price: 365.2,
      totalValue: 4382.4,
      tradeDate: now,
      orderType: 'LIMIT',
      status: 'FILLED'
    }
  ];

  const orders = trades.map((trade) => ({
    id: uuidv4(),
    symbol: trade.symbol,
    side: trade.side,
    quantity: trade.quantity,
    price: trade.price,
    totalValue: trade.totalValue,
    orderDate: trade.tradeDate,
    orderType: trade.orderType,
    status: trade.status
  }));

  return {
    portfolio,
    trades,
    orders,
    market_data: [],
    performance: [],
    risk_metrics: [],
    watchlist: []
  };
}

class Database {
  constructor() {
    this.data = this.loadData();
    console.log('Connected to JSON database');
  }

  loadData() {
    try {
      if (fs.existsSync(DB_PATH)) {
        const parsed = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
        return {
          portfolio: Array.isArray(parsed.portfolio) ? parsed.portfolio : [],
          trades: Array.isArray(parsed.trades) ? parsed.trades : [],
          orders: Array.isArray(parsed.orders) ? parsed.orders : [],
          market_data: Array.isArray(parsed.market_data) ? parsed.market_data : [],
          performance: Array.isArray(parsed.performance) ? parsed.performance : [],
          risk_metrics: Array.isArray(parsed.risk_metrics) ? parsed.risk_metrics : [],
          watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : []
        };
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }

    const defaults = createDefaultData();
    fs.writeFileSync(DB_PATH, JSON.stringify(defaults, null, 2));
    return defaults;
  }

  saveData() {
    try {
      fs.writeFileSync(DB_PATH, JSON.stringify(this.data, null, 2));
    } catch (err) {
      console.error('Error saving data:', err);
    }
  }

  addToPortfolio(symbol, quantity, averageCost, sector = 'Technology') {
    const id = uuidv4();
    const portfolio = {
      id,
      symbol,
      quantity,
      averageCost,
      currentPrice: averageCost,
      totalValue: quantity * averageCost,
      gainLoss: 0,
      gainLossPercent: 0,
      sector,
      dateAdded: new Date().toISOString(),
      lastUpdated: new Date().toISOString()
    };
    this.data.portfolio.push(portfolio);
    this.saveData();
    return portfolio;
  }

  getPortfolio() {
    return this.data.portfolio;
  }

  getPortfolioItem(symbol) {
    return this.data.portfolio.find((p) => p.symbol === symbol);
  }

  updatePortfolioPrice(symbol, newPrice) {
    const item = this.getPortfolioItem(symbol);
    if (item) {
      item.currentPrice = newPrice;
      item.totalValue = item.quantity * newPrice;
      item.gainLoss = (newPrice - item.averageCost) * item.quantity;
      item.gainLossPercent = ((newPrice - item.averageCost) / item.averageCost) * 100;
      item.lastUpdated = new Date().toISOString();
      this.saveData();
    }
    return item;
  }

  removeFromPortfolio(symbol) {
    const index = this.data.portfolio.findIndex((p) => p.symbol === symbol);
    if (index > -1) {
      const removed = this.data.portfolio.splice(index, 1);
      this.saveData();
      return removed[0];
    }
    return null;
  }

  addTrade(symbol, side, quantity, price, orderType = 'MARKET') {
    const id = uuidv4();
    const trade = {
      id,
      symbol,
      side,
      quantity,
      price,
      totalValue: quantity * price,
      tradeDate: new Date().toISOString(),
      orderType,
      status: 'FILLED'
    };
    this.data.trades.push(trade);
    this.saveData();
    return trade;
  }

  getTrades() {
    return this.data.trades;
  }

  addOrder(symbol, side, quantity, price, orderType = 'LIMIT') {
    const id = uuidv4();
    const order = {
      id,
      symbol,
      side,
      quantity,
      price,
      totalValue: quantity * price,
      orderDate: new Date().toISOString(),
      orderType,
      status: 'OPEN'
    };
    this.data.orders.push(order);
    this.saveData();
    return order;
  }

  getOrders() {
    return this.data.orders;
  }

  cancelOrder(orderId) {
    const order = this.data.orders.find((o) => o.id === orderId);
    if (order) {
      order.status = 'CANCELLED';
      this.saveData();
    }
    return order;
  }

  addMarketData(symbol, price, volume, change) {
    const marketData = {
      id: uuidv4(),
      symbol,
      price,
      volume,
      change,
      timestamp: new Date().toISOString()
    };
    this.data.market_data.push(marketData);
    this.saveData();
    return marketData;
  }

  getMarketData() {
    return this.data.market_data;
  }

  addPerformanceMetric(metricType, value) {
    const metric = {
      id: uuidv4(),
      metricType,
      value,
      timestamp: new Date().toISOString()
    };
    this.data.performance.push(metric);
    this.saveData();
    return metric;
  }

  getPerformanceMetrics() {
    return this.data.performance;
  }

  addRiskMetric(metricType, value) {
    const metric = {
      id: uuidv4(),
      metricType,
      value,
      timestamp: new Date().toISOString()
    };
    this.data.risk_metrics.push(metric);
    this.saveData();
    return metric;
  }

  getRiskMetrics() {
    return this.data.risk_metrics;
  }

  addToWatchlist(symbol) {
    const item = {
      id: uuidv4(),
      symbol,
      addedDate: new Date().toISOString()
    };
    this.data.watchlist.push(item);
    this.saveData();
    return item;
  }

  getWatchlist() {
    return this.data.watchlist;
  }

  removeFromWatchlist(symbol) {
    const index = this.data.watchlist.findIndex((w) => w.symbol === symbol);
    if (index > -1) {
      const removed = this.data.watchlist.splice(index, 1);
      this.saveData();
      return removed[0];
    }
    return null;
  }

  close() {
  }
}

module.exports = new Database();
