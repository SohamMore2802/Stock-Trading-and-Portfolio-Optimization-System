import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, TrendingUp, Layers } from 'lucide-react';
import '../styles/Navbar.css';

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <TrendingUp size={28} />
          <span>StockOptima</span>
        </Link>

        <div className={`nav-menu ${isOpen ? 'active' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
            Dashboard
          </Link>
          <Link to="/portfolio" className="nav-link" onClick={() => setIsOpen(false)}>
            Portfolio
          </Link>
          <Link to="/trading" className="nav-link" onClick={() => setIsOpen(false)}>
            Trading
          </Link>
          <Link to="/trading-types" className="nav-link nav-link-highlight" onClick={() => setIsOpen(false)}>
            <Layers size={14} /> Strategies
          </Link>
          <Link to="/market" className="nav-link" onClick={() => setIsOpen(false)}>
            Market
          </Link>
          <Link to="/analytics" className="nav-link" onClick={() => setIsOpen(false)}>
            Analytics
          </Link>
          <Link to="/optimization" className="nav-link" onClick={() => setIsOpen(false)}>
            Optimization
          </Link>
        </div>

        <div className="hamburger" onClick={toggleMenu}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
