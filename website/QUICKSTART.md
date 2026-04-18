# 🚀 Quick Start Guide

## Prerequisites
- Node.js (v14+) - https://nodejs.org/
- npm (comes with Node.js)

## Installation

### Windows
```bash
cd website
.\setup.bat
```

### macOS / Linux
```bash
cd website
chmod +x setup.sh
./setup.sh
```

## Starting the Application

### Step 1: Start Backend Server (Terminal 1)
```bash
cd website/backend
npm start
```

You should see:
```
🚀 Stock Trading API Server running on port 5000
```

### Step 2: Start Frontend (Terminal 2)
```bash
cd website/frontend
npm start
```

The app will automatically open at `http://localhost:3000`

## Default Pages Available

1. **Dashboard** - Portfolio overview and performance
2. **Portfolio** - Manage your holdings
3. **Trading** - Place buy/sell orders
4. **Market** - View trending stocks
5. **Analytics** - Detailed performance analytics
6. **Optimization** - Portfolio optimization recommendations

## Features to Try

### Add a Position
1. Go to "Portfolio"
2. Click "Add Position"
3. Enter: Symbol (AAPL), Quantity (100), Price (150.00)
4. Click "Add Position"

### Place a Trade
1. Go to "Trading"
2. Enter trade details
3. Click "Place Order"
4. View in Recent Orders

### View Analytics
1. Go to "Analytics"
2. See portfolio metrics
3. View sector breakdown

## 🎨 UI Features

- **Modern Dark Theme**: Gradient backgrounds and glassmorphism
- **Real-time Charts**: Using Recharts for visualizations
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Professional transitions and hover effects

## 📊 API Endpoints

All endpoints are prefixed with `http://localhost:5000/api/`

### Portfolio Operations
- `GET /portfolio` - Get all holdings
- `POST /portfolio/add` - Add new position
- `POST /portfolio/remove` - Remove position

### Trading
- `POST /trades/place` - Execute trade
- `GET /trades` - Get trade history
- `GET /trades/orders` - Get orders

### Analytics
- `GET /analytics/metrics` - Portfolio metrics
- `GET /analytics/sector` - Sector analysis

### Optimization
- `GET /optimization/rebalance` - Rebalancing advice
- `GET /optimization/risk` - Risk metrics

## 💾 Database

SQLite database is automatically created at:
```
website/data/trading.db
```

Tables created automatically:
- portfolio
- trades
- orders
- market_data
- performance
- risk_metrics
- watchlist

## 🔧 Troubleshooting

### Port Already in Use
If port 5000 or 3000 is already in use:

**Backend (change port):**
```bash
PORT=5001 npm start
```

**Frontend (change port):**
Windows:
```bash
set PORT=3001 && npm start
```

Linux/macOS:
```bash
PORT=3001 npm start
```

### Dependencies Not Installing
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database Issues
Delete the database file and it will recreate automatically:
```bash
rm website/data/trading.db
```

## 📦 Project Structure

```
website/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── package.json
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── App.js
│   │   └── index.js
│   ├── public/
│   ├── package.json
│   └── README.md
├── data/
│   └── trading.db (auto-created)
├── setup.bat
├── setup.sh
└── README.md
```

## 🌟 Next Steps

1. ✅ Add sample stocks to portfolio
2. ✅ Execute some trades
3. ✅ View analytics and metrics
4. ✅ Check optimization recommendations
5. ✅ Explore all pages and features

## 📧 Support

For issues or questions, refer to the detailed README.md in the project root.

---

**Enjoy your Stock Trading Platform! 🚀📈**
