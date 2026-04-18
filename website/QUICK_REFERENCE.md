# 🚀 QUICK REFERENCE CARD

## ⚡ 3-STEP STARTUP

### Step 1: Install
```bash
cd website
setup.bat  # Windows
./setup.sh # macOS/Linux
```

### Step 2: Backend (Terminal 1)
```bash
cd backend && npm start
```
✓ Runs on http://localhost:5000

### Step 3: Frontend (Terminal 2)
```bash
cd frontend && npm start
```
✓ Opens http://localhost:3000

---

## 📋 PAGES

| Page | URL | Purpose |
|------|-----|---------|
| Dashboard | / | Portfolio overview & charts |
| Portfolio | /portfolio | Manage holdings |
| Trading | /trading | Place buy/sell orders |
| Market | /market | Trending stocks |
| Analytics | /analytics | Performance analysis |
| Optimization | /optimization | Rebalancing advice |

---

## 🎯 FEATURES

- ✅ Add/remove holdings
- ✅ Place buy/sell orders
- ✅ View performance charts
- ✅ Sector analysis
- ✅ Risk calculation
- ✅ Portfolio metrics
- ✅ Rebalancing tips

---

## 📁 KEY FILES

**Backend Start**: `backend/src/server.js`
**Frontend Start**: `frontend/src/App.js`
**Database**: `backend/src/models/database.js`
**Routes**: `backend/src/routes/*`
**Pages**: `frontend/src/pages/*`
**Styles**: `frontend/src/styles/*`

---

## 💾 API ENDPOINTS

```
GET    /api/portfolio
POST   /api/portfolio/add
POST   /api/trades/place
GET    /api/analytics/metrics
GET    /api/optimization/rebalance
```

---

## 🎨 COLORS

- Primary: #0066cc (Blue)
- Secondary: #00d4ff (Cyan)
- Success: #00d084 (Green)
- Danger: #ff4757 (Red)

---

## 📊 DATABASE TABLES

1. portfolio - Holdings
2. trades - Trade history
3. orders - Orders
4. market_data - Prices
5. performance - History
6. risk_metrics - Risk
7. watchlist - Watched stocks

---

## 🚁 TROUBLESHOOT

**Port in use?**
```bash
PORT=5001 npm start
```

**Dependencies fail?**
```bash
npm cache clean --force
npm install
```

**Database error?**
```bash
rm website/data/trading.db
# Restart - recreates automatically
```

---

## 📚 DOCS

- `QUICKSTART.md` - Fast setup
- `README.md` - Full overview
- `SETUP_COMPLETE.md` - Detailed guide
- `PROJECT_SUMMARY.md` - Features summary
- `FILE_MANIFEST.md` - All files list

---

## ⏱️ TIMELINE

| Task | Time |
|------|------|
| Setup | 3-5 min |
| Backend start | 10 sec |
| Frontend start | 10 sec |
| Add test data | 2 min |
| Total ready | ~6 min |

---

## ✨ READY TO GO!

Everything is created. Just run:
1. setup.bat (or setup.sh)
2. npm start (in backend)
3. npm start (in frontend)

🎉 **Your website is ready!**

---

## 📱 TEST DATA

1. **Add Holdings**: Portfolio > Add Position
2. **Place Trades**: Trading > Enter details > Place Order
3. **View Charts**: Dashboard > Charts auto-update
4. **Check Optimization**: Optimization > See recommendations

---

## 🔗 USEFUL LINKS

- Node.js: https://nodejs.org/
- React: https://react.dev/
- Express: https://expressjs.com/
- SQLite: https://www.sqlite.org/
- Recharts: https://recharts.org/

---

**Start now. Build fast. Enjoy! 🚀**
