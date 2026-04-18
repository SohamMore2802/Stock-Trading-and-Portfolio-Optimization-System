import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './styles/App.css';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Trading from './pages/Trading';
import Analytics from './pages/Analytics';
import Optimization from './pages/Optimization';
import Market from './pages/Market';
import TradingTypes from './pages/TradingTypes';

function App() {
  return (
    <Router>
      <div className="app">
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/trading" element={<Trading />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/optimization" element={<Optimization />} />
          <Route path="/market" element={<Market />} />
          <Route path="/trading-types" element={<TradingTypes />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
