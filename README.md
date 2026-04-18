# Stock Trading and Portfolio Optimization System

A high-performance, full-stack quantitative trading and portfolio optimization platform. This project integrates an advanced C++ quantitative engine with a modern web interface for real-time analytics, risk management, and trading simulation.

## 🚀 System Architecture

The platform is divided into three core components:

1.  **Quantitative Engine (C++)**: High-performance core for order book management, technical indicators, and mathematical modeling (ARIMA, Kalman Filters, GARCH).
2.  **Web Backend (Node.js/Express)**: REST API layer managing the database (SQLite), user portfolios, and coordinating between the frontend and quant logic.
3.  **Analytics Frontend (React.js)**: A premium, dark-mode dashboard featuring interactive visualizations, real-time metrics, and institutional-grade trading tools.

---

## ✨ Features

### 🛠 Quantitative Engine (C++)
- **Order Book Management**: Priority-based LOB with spread and imbalance analysis.
- **Risk Management System**: Real-time VaR (Value at Risk) calculation, drawdown limits, and position sizing.
- **Advanced Modeling**:
  - Technical Indicators (RSI, MACD, Bollinger Bands, EMA).
  - Predictive Analytics (ARIMA forecasting, Kalman Filter state estimation).
  - Volatility Modeling (GARCH).
- **Portfolio Optimization**: Modern Portfolio Theory (MPT) implementation for sharpe ratio maximization.

### 🌐 Web Platform
- **Comprehensive Dashboard**: Real-time portfolio value tracking and performance metrics.
- **Advanced Trading Terminal**: Simulation of MARKET, LIMIT, and STOP orders.
- **Market Insights**: Sector performance analytics and trending stock tracking.
- **Responsive Analytics**: High-density charts using Recharts for visual strategy auditing.

---

## 🛠 Tech Stack

- **Languages**: C++, JavaScript (ES6+), SQL
- **Frontend**: React 18, Recharts, Lucide Icons, Axios
- **Backend**: Node.js, Express.js, SQLite3
- **Simulation**: Custom-built market data generator in C++

---

## 📦 Getting Started

### Prerequisites
- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (v14+)
- C++ Compiler (GCC/Clang/MSVC) with C++17 support

### Installation

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/SohamMore2802/Stock-Trading-and-Portfolio-Optimization-System.git
    cd Stock-Trading-and-Portfolio-Optimization-System
    ```

2.  **Setup Backend**
    ```bash
    cd website/backend
    npm install
    npm start
    ```

3.  **Setup Frontend**
    ```bash
    cd ../frontend
    npm install
    npm start
    ```

4.  **Run Quantitative Sim (Optional)**
    ```bash
    g++ main.cpp -o quant_engine
    ./quant_engine
    ```

---

## 📊 Project Structure

```text
.
├── main.cpp                # Main entry point for C++ Quant Engine
├── algo.cpp                # Algorithmic Trading Logic
├── website/
│   ├── backend/            # Express API & SQLite Database
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── database.sqlite
│   └── frontend/           # React Application
│       ├── src/
│       └── public/
└── README.md               # Main Project Documentation
```

---

## 🛡 Security & Performance
- **Parameterized SQL Queries**: Prevent SQL injection.
- **Concurrency Control**: Thread-safe operations in the C++ engine using mutexes.
- **Optimized Layouts**: Efficient CSS Grid/Flexbox design for low-latency UI rendering.

## 📧 Contact
For any queries or support, please reach out via the issue tracker.

---
**Built with precision for Quantitative Excellence.**
