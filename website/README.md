# Stock Trading & Portfolio Optimization Website

## 🚀 Complete Full-Stack Application

This is a professional, feature-rich stock trading and portfolio optimization platform built with modern web technologies.

## 📋 Project Structure

### Backend (Node.js/Express)
- **API Server**: Express REST API on port 5000
- **Database**: SQLite3 for persistent data storage
- **Controllers**: Portfolio, Trading, Analytics, Optimization
- **Routes**: Modular route organization

### Frontend (React)
- **Pages**: Dashboard, Portfolio, Trading, Analytics, Market, Optimization
- **Components**: Reusable UI components
- **Styling**: Modern CSS with gradients and animations
- **Charts**: Recharts for data visualization

## ✨ Features

### 1. **Dashboard**
- Portfolio value overview
- Performance charts (30-day history)
- Portfolio allocation visualization
- Key metrics: holdings, trades, returns

### 2. **Portfolio Management**
- Add/remove positions
- Track holdings with cost basis
- Real-time gain/loss calculations
- Sector-based organization
- Detailed holdings table

### 3. **Trading**
- Place orders (BUY/SELL)
- Multiple order types (MARKET, LIMIT, STOP)
- Order history tracking
- Order status management
- Real-time order updates

### 4. **Market Overview**
- Trending stocks display
- Market insights
- Volatility tracking
- Sector performance
- Quick portfolio additions

### 5. **Analytics**
- Portfolio metrics summary
- Top/worst performers
- Sector analysis
- Technical indicators
- Performance charts

### 6. **Optimization**
- Portfolio rebalancing recommendations
- Allocation comparison
- Risk metrics calculation
- Leverage tracking
- Optimization tips

## 🛠️ Tech Stack

### Backend
```
Node.js
Express.js
SQLite3
UUID
Moment.js
CORS
```

### Frontend
```
React 18
React Router DOM
Recharts (Charts & Graphs)
Lucide React (Icons)
Axios (HTTP Client)
CSS3 (Modern Styling)
```

## 🎨 UI/UX Features

- **Modern Design**: Gradient backgrounds, glassmorphism effects
- **Responsive Layout**: Mobile, tablet, and desktop optimized
- **Dark Theme**: Easy on the eyes, professional appearance
- **Smooth Animations**: Transitions and hover effects
- **Interactive Charts**: Real-time data visualization
- **Accessibility**: Semantic HTML, proper contrast ratios

## 📦 Installation & Setup

### Backend Setup
```bash
cd website/backend
npm install
npm start
# API runs on http://localhost:5000
```

### Frontend Setup
```bash
cd website/frontend
npm install
npm start
# App runs on http://localhost:3000
```

## 🚀 API Endpoints

### Portfolio
- `GET /api/portfolio` - Get portfolio holdings
- `POST /api/portfolio/add` - Add position
- `POST /api/portfolio/remove` - Remove position
- `POST /api/portfolio/update-prices` - Update prices

### Trading
- `POST /api/trades/place` - Place order
- `GET /api/trades` - Get trade history
- `GET /api/trades/orders` - Get orders

### Analytics
- `GET /api/analytics/metrics` - Portfolio metrics
- `GET /api/analytics/sector` - Sector analysis
- `GET /api/analytics/chart` - Price charts

### Market
- `GET /api/market/trending` - Trending stocks

### Optimization
- `GET /api/optimization/rebalance` - Rebalancing advice
- `GET /api/optimization/allocation` - Allocation data
- `GET /api/optimization/risk` - Risk metrics

## 📊 Database Schema

### Tables
- `portfolio`: Holdings and positions
- `trades`: Trade history
- `orders`: Order management
- `market_data`: Market prices
- `performance`: Historical performance
- `risk_metrics`: Risk calculations
- `watchlist`: Watched stocks

## 🎯 Performance Optimizations

- CSS Grid & Flexbox for efficient layouts
- Recharts for optimized chart rendering
- SQLite for fast data queries
- Local state management
- Lazy loading components
- Responsive images and icons

## 🔐 Security Features

- Input validation on all forms
- SQL injection prevention (parameterized queries)
- CORS configuration
- Error handling and logging
- Secure data storage in SQLite

## 📱 Responsive Design

- **Desktop**: Full featured interface (1400px+)
- **Tablet**: Optimized layout (768px - 1024px)
- **Mobile**: Touch-friendly interface (<768px)
- **Small Mobile**: Compact view (<480px)

## 🌟 Key Highlights

✅ Professional grade UI/UX
✅ Real-time updates
✅ Comprehensive analytics
✅ Portfolio tracking
✅ Risk management
✅ Order management
✅ Mobile responsive
✅ Fast performance
✅ Beautiful charts
✅ Dark theme

## 🚀 Future Enhancements

- Real market data integration (Alpha Vantage, IEX Cloud)
- User authentication & multi-user support
- Advanced technical indicators
- Alerts & notifications
- Export to PDF/Excel
- Mobile app (React Native)
- WebSocket for real-time updates
- Machine learning predictions
- Backtesting engine
- Paper trading mode

## 📧 Support

For issues and support, please refer to the project documentation.

---

**Built with ❤️ for Stock Trading & Portfolio Optimization**
