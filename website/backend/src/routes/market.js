const express = require('express');
const router = express.Router();

const STOCKS = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 182.43, change: 2.5, volume: 52300000, marketCap: 2.84e12, pe: 28.4, sector: 'Technology', high52: 199.62, low52: 124.17, avgVolume: 58100000 },
  { symbol: 'MSFT', name: 'Microsoft Corp.', price: 378.91, change: 1.8, volume: 48200000, marketCap: 2.81e12, pe: 35.2, sector: 'Technology', high52: 430.82, low52: 309.45, avgVolume: 22500000 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.5, change: 3.2, volume: 42100000, marketCap: 1.78e12, pe: 24.6, sector: 'Technology', high52: 153.78, low52: 102.21, avgVolume: 30200000 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 196.84, change: -0.5, volume: 38500000, marketCap: 2.04e12, pe: 62.1, sector: 'Consumer Discretionary', high52: 201.2, low52: 118.35, avgVolume: 45600000 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 248.73, change: 4.1, volume: 55200000, marketCap: 7.925e11, pe: 72.3, sector: 'Consumer Discretionary', high52: 278.98, low52: 138.8, avgVolume: 110400000 },
  { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 874.15, change: 6.8, volume: 65800000, marketCap: 2.15e12, pe: 72.6, sector: 'Technology', high52: 974.0, low52: 402.93, avgVolume: 50300000 },
  { symbol: 'META', name: 'Meta Platforms', price: 512.34, change: 2.1, volume: 28900000, marketCap: 1.31e12, pe: 26.3, sector: 'Communication Services', high52: 531.49, low52: 279.4, avgVolume: 18700000 },
  { symbol: 'BRK.B', name: 'Berkshire Hathaway', price: 390.87, change: -0.3, volume: 5800000, marketCap: 8.553e11, pe: 9.4, sector: 'Financials', high52: 395.23, low52: 318.43, avgVolume: 4200000 },
  { symbol: 'JPM', name: 'JPMorgan Chase', price: 196.42, change: -1.2, volume: 12400000, marketCap: 5.698e11, pe: 11.6, sector: 'Financials', high52: 220.82, low52: 135.19, avgVolume: 10800000 },
  { symbol: 'JNJ', name: 'Johnson & Johnson', price: 151.73, change: 0.4, volume: 8900000, marketCap: 3.641e11, pe: 15.2, sector: 'Healthcare', high52: 175.97, low52: 143.13, avgVolume: 7300000 },
  { symbol: 'V', name: 'Visa Inc.', price: 272.38, change: 1.6, volume: 7200000, marketCap: 5.559e11, pe: 30.4, sector: 'Financials', high52: 290.96, low52: 220.52, avgVolume: 6500000 },
  { symbol: 'PG', name: 'Procter & Gamble', price: 160.14, change: -0.8, volume: 6300000, marketCap: 3.756e11, pe: 25.1, sector: 'Consumer Staples', high52: 167.24, low52: 141.45, avgVolume: 5900000 },
  { symbol: 'UNH', name: 'UnitedHealth Group', price: 521.47, change: -2.1, volume: 3800000, marketCap: 4.815e11, pe: 22.8, sector: 'Healthcare', high52: 554.99, low52: 430.68, avgVolume: 3200000 },
  { symbol: 'HD', name: 'Home Depot Inc.', price: 345.12, change: 1.3, volume: 4100000, marketCap: 3.427e11, pe: 23.5, sector: 'Consumer Discretionary', high52: 395.85, low52: 274.26, avgVolume: 3800000 },
  { symbol: 'MA', name: 'Mastercard Inc.', price: 451.23, change: 2.0, volume: 3900000, marketCap: 4.268e11, pe: 36.2, sector: 'Financials', high52: 490.35, low52: 348.21, avgVolume: 3500000 },
  { symbol: 'XOM', name: 'Exxon Mobil Corp.', price: 116.84, change: -1.7, volume: 18200000, marketCap: 4.692e11, pe: 13.4, sector: 'Energy', high52: 123.75, low52: 95.77, avgVolume: 17600000 },
  { symbol: 'PFE', name: 'Pfizer Inc.', price: 27.62, change: -3.4, volume: 42700000, marketCap: 1.569e11, pe: 12.8, sector: 'Healthcare', high52: 42.91, low52: 25.2, avgVolume: 38400000 },
  { symbol: 'NFLX', name: 'Netflix Inc.', price: 628.74, change: 5.3, volume: 9800000, marketCap: 2.715e11, pe: 48.7, sector: 'Communication Services', high52: 700.99, low52: 344.73, avgVolume: 7200000 },
  { symbol: 'ADBE', name: 'Adobe Inc.', price: 480.25, change: -1.5, volume: 4500000, marketCap: 2.138e11, pe: 47.2, sector: 'Technology', high52: 638.25, low52: 433.95, avgVolume: 3900000 },
  { symbol: 'AMD', name: 'Advanced Micro Dev.', price: 164.38, change: 7.2, volume: 78300000, marketCap: 2.652e11, pe: 294.2, sector: 'Technology', high52: 227.3, low52: 93.12, avgVolume: 56800000 },
  { symbol: 'INTC', name: 'Intel Corp.', price: 43.27, change: -4.8, volume: 35600000, marketCap: 1.835e11, pe: 32.1, sector: 'Technology', high52: 51.28, low52: 29.41, avgVolume: 48200000 },
  { symbol: 'CRM', name: 'Salesforce Inc.', price: 296.48, change: 1.9, volume: 5700000, marketCap: 2.881e11, pe: 58.4, sector: 'Technology', high52: 348.92, low52: 193.54, avgVolume: 4600000 },
  { symbol: 'DIS', name: 'Walt Disney Co.', price: 112.35, change: -0.9, volume: 11200000, marketCap: 2.058e11, pe: 72.4, sector: 'Communication Services', high52: 120.22, low52: 78.73, avgVolume: 10400000 },
  { symbol: 'BAC', name: 'Bank of America', price: 38.47, change: -2.3, volume: 42100000, marketCap: 3.052e11, pe: 12.4, sector: 'Financials', high52: 38.73, low52: 24.96, avgVolume: 38700000 },
  { symbol: 'KO', name: 'The Coca-Cola Co.', price: 61.34, change: 0.7, volume: 15400000, marketCap: 2.647e11, pe: 24.8, sector: 'Consumer Staples', high52: 64.99, low52: 51.55, avgVolume: 14800000 }
];

function generateSparkline(basePrice, change) {
  const points = [];
  let price = basePrice * (1 - change / 200);
  for (let i = 0; i < 20; i += 1) {
    price += (Math.random() - 0.48) * basePrice * 0.008;
    points.push(parseFloat(price.toFixed(2)));
  }
  points.push(basePrice);
  return points;
}

const enrichedStocks = STOCKS.map((stock) => ({
  ...stock,
  sparkline: generateSparkline(stock.price, stock.change),
  dividend: stock.sector === 'Consumer Staples' || stock.sector === 'Financials' ? parseFloat((Math.random() * 4 + 0.5).toFixed(2)) : 0,
  beta: parseFloat((Math.random() * 1.5 + 0.3).toFixed(2)),
  dayRange: `$${stock.low52.toFixed(2)} - $${stock.high52.toFixed(2)}`
}));

router.get('/trending', (req, res) => {
  const trending = enrichedStocks.filter((stock) =>
    ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'NVDA', 'META', 'NFLX'].includes(stock.symbol)
  );
  res.json(trending);
});

router.get('/all', (req, res) => {
  const { search, sector } = req.query;
  let result = [...enrichedStocks];

  if (search) {
    const q = String(search).toLowerCase();
    result = result.filter((stock) =>
      stock.symbol.toLowerCase().includes(q) || stock.name.toLowerCase().includes(q)
    );
  }

  if (sector && sector !== 'All') {
    result = result.filter((stock) => stock.sector === sector);
  }

  res.json(result);
});

router.get('/gainers', (req, res) => {
  res.json(
    [...enrichedStocks]
      .filter((stock) => stock.change > 0)
      .sort((a, b) => b.change - a.change)
      .slice(0, 10)
  );
});

router.get('/losers', (req, res) => {
  res.json(
    [...enrichedStocks]
      .filter((stock) => stock.change < 0)
      .sort((a, b) => a.change - b.change)
      .slice(0, 10)
  );
});

router.get('/indices', (req, res) => {
  res.json([
    { name: 'S&P 500', value: 5204.34, change: 0.82, points: 42.33 },
    { name: 'NASDAQ', value: 16398.83, change: 1.34, points: 216.9 },
    { name: 'Dow Jones', value: 39150.45, change: 0.29, points: 112.34 },
    { name: 'Russell 2000', value: 2065.31, change: -0.51, points: -10.58 },
    { name: 'VIX', value: 18.52, change: -3.21, points: -0.62 },
    { name: 'Crude Oil', value: 79.34, change: 1.15, points: 0.9 },
    { name: 'Gold', value: 2342.1, change: 0.44, points: 10.2 },
    { name: 'BTC/USD', value: 68423, change: 2.87, points: 1912 }
  ]);
});

router.get('/sectors', (req, res) => {
  res.json([
    { name: 'Technology', change: 2.4, value: 12.8e12, stocks: 8, color: '#00d4ff' },
    { name: 'Healthcare', change: -0.8, value: 5.2e12, stocks: 3, color: '#ff6b6b' },
    { name: 'Financials', change: -1.1, value: 7.1e12, stocks: 4, color: '#ffa500' },
    { name: 'Consumer Discretionary', change: 1.9, value: 4.3e12, stocks: 3, color: '#00d084' },
    { name: 'Energy', change: -1.7, value: 2.8e12, stocks: 1, color: '#ff4757' },
    { name: 'Consumer Staples', change: 0.6, value: 3.4e12, stocks: 2, color: '#7bed9f' },
    { name: 'Communication Services', change: 2.8, value: 4.9e12, stocks: 3, color: '#a29bfe' }
  ]);
});

router.get('/news', (req, res) => {
  res.json([
    { id: 1, title: 'Fed Signals Potential Rate Cuts as Inflation Cools to 2.8%', source: 'Reuters', time: '2m ago', sentiment: 'positive', tags: ['S&P 500', 'Bonds'] },
    { id: 2, title: 'NVIDIA Surges After Record Data Center Revenue Beats Estimates', source: 'Bloomberg', time: '15m ago', sentiment: 'positive', tags: ['NVDA', 'AMD'] },
    { id: 3, title: 'Apple Plans Major AI Integration Across iPhone Lineup for 2025', source: 'WSJ', time: '32m ago', sentiment: 'positive', tags: ['AAPL', 'MSFT'] },
    { id: 4, title: 'Pfizer Shares Drop as Drug Trial Misses Primary Endpoint', source: 'CNBC', time: '1h ago', sentiment: 'negative', tags: ['PFE', 'Healthcare'] },
    { id: 5, title: 'Tesla Deliveries Beat Forecasts Despite EV Market Slowdown', source: 'MarketWatch', time: '2h ago', sentiment: 'positive', tags: ['TSLA'] },
    { id: 6, title: 'Intel Faces Margin Pressure as Competition Intensifies', source: 'FT', time: '3h ago', sentiment: 'negative', tags: ['INTC', 'AMD'] },
    { id: 7, title: 'Amazon Web Services Launches New AI Infrastructure Offering', source: 'TechCrunch', time: '4h ago', sentiment: 'positive', tags: ['AMZN', 'GOOGL'] },
    { id: 8, title: 'Bank of America Reports Mixed Q4 Earnings Amid Rate Uncertainty', source: 'Reuters', time: '5h ago', sentiment: 'neutral', tags: ['BAC', 'JPM'] }
  ]);
});

router.get('/watchlist', (req, res) => {
  res.json([]);
});

module.exports = router;
