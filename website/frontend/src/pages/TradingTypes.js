import React, { useState } from 'react';
import {
  Zap, BarChart2, TrendingUp, Activity, Clock, Cpu, Package, BookOpen,
  ChevronRight, X, Send, Info, CheckCircle, AlertTriangle, BarChart
} from 'lucide-react';
import '../styles/TradingTypes.css';

/* ──────────────────────────────────────────────
   Trading type definitions
────────────────────────────────────────────── */
const TRADING_TYPES = [
  {
    id: 'intraday',
    label: 'Intraday Trading',
    short: 'Intraday',
    icon: <Zap size={28} />,
    color: '#00d4ff',
    gradient: 'linear-gradient(135deg, #0066cc 0%, #00d4ff 100%)',
    tagline: 'Open & close positions within the same trading session.',
    timeframe: '< 1 Day',
    riskLevel: 4,
    returnPotential: 4,
    complexity: 4,
    capitalReq: 'Medium',
    description:
      'Intraday traders buy and sell financial instruments within the same trading day. Positions are never held overnight, eliminating gap-risk. Success depends on technical analysis, level-2 quotes, and rapid execution.',
    keyStrategies: ['Breakout Trading', 'Scalping', 'Range Trading', 'News-Based Plays'],
    tools: ['Level 2 Quotes', 'Time & Sales', 'VWAP', 'RSI', 'MACD'],
    bestFor: ['Stocks', 'Futures', 'Forex', 'Crypto'],
    pros: ['No overnight risk', 'Frequent opportunities', 'Leverage available'],
    cons: ['High stress', 'Pattern Day Trader rule ($25k min)', 'High transaction costs'],
    orderTypes: ['MARKET', 'LIMIT', 'STOP', 'STOP_LIMIT', 'MOC'],
    tips: 'Set strict stop-losses at 0.5–1% of account. Never average down on a losing intraday position.',
  },
  {
    id: 'swing',
    label: 'Swing Trading',
    short: 'Swing',
    icon: <BarChart2 size={28} />,
    color: '#a29bfe',
    gradient: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
    tagline: 'Capture multi-day price swings using technical momentum.',
    timeframe: '2–10 Days',
    riskLevel: 3,
    returnPotential: 3,
    complexity: 3,
    capitalReq: 'Low–Medium',
    description:
      'Swing traders hold positions for several days to weeks, aiming to profit from short-term price swings. They rely heavily on technical analysis, chart patterns, and momentum indicators to time entries and exits.',
    keyStrategies: ['Breakout & Retest', 'Pullback to Moving Average', 'Fibonacci Retracements', 'Chart Patterns'],
    tools: ['EMA/SMA', 'RSI', 'Bollinger Bands', 'Volume Analysis', 'Candlestick Patterns'],
    bestFor: ['Stocks', 'ETFs', 'Options', 'Crypto'],
    pros: ['Less screen time', 'Lower transaction costs', 'Good risk/reward setups'],
    cons: ['Overnight & weekend risk', 'Earnings gaps can hurt', 'Requires patience'],
    orderTypes: ['LIMIT', 'STOP_LIMIT', 'TRAILING_STOP'],
    tips: 'Focus on stocks in strong sector trends. Look for 3:1 reward-to-risk setups minimum.',
  },
  {
    id: 'scalp',
    label: 'Scalp Trading',
    short: 'Scalp',
    icon: <Activity size={28} />,
    color: '#fd79a8',
    gradient: 'linear-gradient(135deg, #e84393 0%, #fd79a8 100%)',
    tagline: 'Profit from tiny price movements with extremely high frequency.',
    timeframe: 'Seconds–Minutes',
    riskLevel: 5,
    returnPotential: 3,
    complexity: 5,
    capitalReq: 'High',
    description:
      'Scalpers make dozens to hundreds of trades per day, capturing small price differences. Profitability depends on extremely low latency, tight spreads, and strict discipline. Even a single large loss can wipe out hours of gains.',
    keyStrategies: ['Bid-Ask Spread Capture', 'Momentum Scalping', 'Market-Making', 'Tape Reading'],
    tools: ['DOM (Depth of Market)', 'Time & Sales', 'Tick Charts', 'Hot-keys', 'Direct Market Access'],
    bestFor: ['Futures', 'Forex', 'Highly Liquid Stocks'],
    pros: ['Very low market exposure per trade', 'Adds up across many trades', 'Clear entry/exit rules'],
    cons: ['Extremely high stress', 'Transaction costs erode profits', 'Requires DMA brokers'],
    orderTypes: ['MARKET', 'LIMIT', 'IOC', 'FOK'],
    tips: 'Use a broker with no per-trade commissions and co-located servers. Practice hotkeys until muscle memory.',
  },
  {
    id: 'momentum',
    label: 'Momentum Trading',
    short: 'Momentum',
    icon: <TrendingUp size={28} />,
    color: '#00d084',
    gradient: 'linear-gradient(135deg, #00b894 0%, #00d084 100%)',
    tagline: 'Ride stocks with strong directional price and volume momentum.',
    timeframe: '1 Day – 2 Weeks',
    riskLevel: 3,
    returnPotential: 4,
    complexity: 3,
    capitalReq: 'Medium',
    description:
      'Momentum traders identify assets with strong recent performance and assume the trend will continue. They buy high and sell higher. Key is entering early in a move and exiting before momentum fades.',
    keyStrategies: ['52-Week High Breakouts', 'Relative Strength Ranking', 'Moving Average Cross', 'Volume Surge Entries'],
    tools: ['Relative Strength (RS)', 'Rate of Change (ROC)', 'ATR', 'Volume Indicators', 'Sector Rotation Analysis'],
    bestFor: ['US Stocks', 'ETFs', 'Crypto', 'Commodities'],
    pros: ['Aligns with market trend', 'Clear entry signals', 'Large moves possible'],
    cons: ['Sharp reversals possible', 'Chasing can be costly', 'Works poorly in ranging markets'],
    orderTypes: ['MARKET', 'STOP', 'TRAILING_STOP'],
    tips: 'Screen for stocks with RS Rating > 80 and breaking out from tight consolidations on above-avg volume.',
  },
  {
    id: 'position',
    label: 'Position Trading',
    short: 'Position',
    icon: <Clock size={28} />,
    color: '#ffa502',
    gradient: 'linear-gradient(135deg, #e17055 0%, #ffa502 100%)',
    tagline: 'Long-term trend following using fundamental and macro catalysts.',
    timeframe: 'Weeks – Months',
    riskLevel: 2,
    returnPotential: 4,
    complexity: 2,
    capitalReq: 'Low',
    description:
      'Position traders hold for weeks to months, riding major market trends based on fundamental analysis and macro-economic factors. This style requires patience and ignoring short-term noise.',
    keyStrategies: ['Trend Following', 'Buy-and-Hold Growth', 'Breakout from Long Base', 'Sector Rotation'],
    tools: ['Weekly/Monthly Charts', '200-Day MA', 'Fundamentals (EPS, Revenue)', 'Macro Indicators', 'P/E Analysis'],
    bestFor: ['Stocks', 'Bonds', 'Commodities', 'ETFs', 'Real Estate'],
    pros: ['Low time commitment', 'Low transaction costs', 'Compound growth potential'],
    cons: ['Capital tied up long term', 'Large drawdowns possible', 'Slow feedback loop'],
    orderTypes: ['LIMIT', 'MARKET', 'GTC', 'TRAILING_STOP'],
    tips: 'Use weekly charts for entries. Only add to winners, never to losers. Set trailing stops to protect profits.',
  },
  {
    id: 'algorithmic',
    label: 'Algorithmic Trading',
    short: 'Algo',
    icon: <Cpu size={28} />,
    color: '#74b9ff',
    gradient: 'linear-gradient(135deg, #0984e3 0%, #74b9ff 100%)',
    tagline: 'Automated, rule-based strategies executed by computer systems.',
    timeframe: 'Any (Automated)',
    riskLevel: 3,
    returnPotential: 4,
    complexity: 5,
    capitalReq: 'High',
    description:
      'Algorithmic trading uses pre-programmed rules to execute orders automatically. Algos can scan thousands of stocks simultaneously, backtest strategies, and execute at speeds no human can match. Used by hedge funds and quantitative traders.',
    keyStrategies: ['Statistical Arbitrage', 'Mean Reversion', 'Trend Following', 'HFT Market Making', 'ML Prediction Models'],
    tools: ['Python / R', 'Backtesting Engines', 'APIs (Alpaca, IBKR)', 'Cloud Infrastructure', 'ML Libraries'],
    bestFor: ['Stocks', 'Futures', 'Forex', 'Options', 'Crypto'],
    pros: ['Emotion-free execution', 'Backtestable', 'Scalable across markets'],
    cons: ['High development effort', 'Overfitting risk', 'Infrastructure costs', 'Black-swan vulnerabilities'],
    orderTypes: ['MARKET', 'LIMIT', 'ALGORITHMIC', 'TWAP', 'VWAP'],
    tips: 'Always forward-test before going live. Monitor algos in real-time — markets change and strategies break.',
  },
  {
    id: 'delivery',
    label: 'Delivery Trading',
    short: 'Delivery',
    icon: <Package size={28} />,
    color: '#55efc4',
    gradient: 'linear-gradient(135deg, #00cec9 0%, #55efc4 100%)',
    tagline: 'Take actual ownership of shares for long-term wealth building.',
    timeframe: 'Months – Years',
    riskLevel: 1,
    returnPotential: 3,
    complexity: 1,
    capitalReq: 'Low',
    description:
      'Delivery trading involves buying shares and holding them in a demat account for the long term. Unlike intraday, you physically own the shares. This is the most common approach for wealth creation and investing.',
    keyStrategies: ['Buy & Hold Blue Chips', 'Dividend Growth Investing', 'SIP (Systematic Investment Plan)', 'Value Averaging'],
    tools: ['Demat Account', 'Fundamental Research', 'Annual Reports', 'Screeners'],
    bestFor: ['Equities', 'ETFs', 'Mutual Funds', 'REITs'],
    pros: ['No daily monitoring needed', 'Dividends & bonuses', 'LTCG tax benefits', 'Compounding over time'],
    cons: ['Capital lock-in', 'Low liquidity', 'No leverage', 'Requires patience'],
    orderTypes: ['LIMIT', 'MARKET', 'GTC', 'GTD'],
    tips: 'Invest only what you won\'t need for 3+ years. Reinvest dividends for compounding. Review annually.',
  },
  {
    id: 'fundamental',
    label: 'Fundamental Trading',
    short: 'Fundamental',
    icon: <BookOpen size={28} />,
    color: '#fdcb6e',
    gradient: 'linear-gradient(135deg, #f39c12 0%, #fdcb6e 100%)',
    tagline: 'Trade based on deep analysis of company financials and business value.',
    timeframe: 'Months – Years',
    riskLevel: 2,
    returnPotential: 4,
    complexity: 4,
    capitalReq: 'Medium',
    description:
      'Fundamental traders analyze a company\'s financial health — earnings, revenue, margins, debt, and competitive moat — to assess whether a stock is undervalued or overvalued. Trades are triggered by earnings events, guidance changes, or macro shifts.',
    keyStrategies: ['Value Investing (Graham/Buffett)', 'GARP (Growth At Reasonable Price)', 'Earnings Catalyst Plays', 'Sector Rotation based on Macro'],
    tools: ['DCF Valuation', 'P/E, P/B, EV/EBITDA', 'Financial Statements', 'Earnings Reports', 'Management Calls'],
    bestFor: ['US & Global Equities', 'REITs', 'Bonds', 'Commodities'],
    pros: ['Sound theoretical basis', 'Lower stress vs. technical', 'Aligns with business reality'],
    cons: ['Market can stay irrational long', 'Time-intensive research', 'Less actionable short-term'],
    orderTypes: ['LIMIT', 'GTC', 'MARKET'],
    tips: 'Focus on companies with wide moats, strong FCF, and honest management. Buy at a margin of safety.',
  },
];

/* ──────────────────────────────────────────────
   Sub-components
────────────────────────────────────────────── */
function RatingDots({ value, max = 5, color }) {
  return (
    <div className="rating-dots">
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className="dot"
          style={{ background: i < value ? color : 'rgba(255,255,255,0.12)' }}
        />
      ))}
    </div>
  );
}

function TypeCard({ type, onSelect }) {
  return (
    <div
      className="type-card"
      style={{ '--card-accent': type.color }}
      onClick={() => onSelect(type)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && onSelect(type)}
    >
      <div className="type-card-glow" style={{ background: type.gradient }} />
      <div className="type-icon" style={{ color: type.color }}>{type.icon}</div>
      <h3 className="type-label">{type.label}</h3>
      <p className="type-tagline">{type.tagline}</p>

      <div className="type-meta-row">
        <div className="type-meta-item">
          <span>Timeframe</span>
          <strong style={{ color: type.color }}>{type.timeframe}</strong>
        </div>
        <div className="type-meta-item">
          <span>Capital</span>
          <strong>{type.capitalReq}</strong>
        </div>
      </div>

      <div className="type-ratings">
        <div className="rating-row">
          <span>Risk</span>
          <RatingDots value={type.riskLevel} color={type.color} />
        </div>
        <div className="rating-row">
          <span>Potential</span>
          <RatingDots value={type.returnPotential} color={type.color} />
        </div>
        <div className="rating-row">
          <span>Complexity</span>
          <RatingDots value={type.complexity} color={type.color} />
        </div>
      </div>

      <div className="type-card-cta" style={{ color: type.color }}>
        Learn More <ChevronRight size={14} />
      </div>
    </div>
  );
}

function DetailModal({ type, onClose }) {
  const [formData, setFormData] = useState({
    symbol: '',
    side: 'BUY',
    quantity: '',
    price: '',
    orderType: type.orderTypes[0],
  });
  const [msg, setMsg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      const res = await fetch('http://localhost:5000/api/trades/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: formData.symbol.toUpperCase(),
          side: formData.side,
          quantity: parseInt(formData.quantity),
          price: parseFloat(formData.price),
          orderType: formData.orderType,
          tradingType: type.id,
        }),
      });
      if (res.ok) {
        setMsg({ ok: true, text: `✓ ${type.short} order placed: ${formData.side} ${formData.quantity} ${formData.symbol.toUpperCase()} @ $${formData.price}` });
        setFormData(f => ({ ...f, symbol: '', quantity: '', price: '' }));
      } else {
        setMsg({ ok: false, text: '✗ Failed to place order. Check all fields.' });
      }
    } catch {
      setMsg({ ok: false, text: '✗ Server error. Is the backend running?' });
    }
    setSubmitting(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ '--modal-accent': type.color }}>
        {/* Header */}
        <div className="modal-header" style={{ background: type.gradient }}>
          <div className="modal-header-text">
            <div className="modal-icon">{type.icon}</div>
            <div>
              <h2>{type.label}</h2>
              <p>{type.tagline}</p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><X size={20} /></button>
        </div>

        <div className="modal-body">
          {/* Description */}
          <div className="modal-section">
            <p className="modal-desc">{type.description}</p>
          </div>

          {/* Stats row */}
          <div className="modal-stats">
            <div className="mstat"><span>Timeframe</span><strong style={{ color: type.color }}>{type.timeframe}</strong></div>
            <div className="mstat"><span>Capital Required</span><strong>{type.capitalReq}</strong></div>
            <div className="mstat">
              <span>Risk Level</span>
              <RatingDots value={type.riskLevel} color={type.color} />
            </div>
            <div className="mstat">
              <span>Return Potential</span>
              <RatingDots value={type.returnPotential} color={type.color} />
            </div>
            <div className="mstat">
              <span>Complexity</span>
              <RatingDots value={type.complexity} color={type.color} />
            </div>
          </div>

          <div className="modal-grid">
            {/* Left column */}
            <div className="modal-col">
              <div className="modal-section">
                <h4><BarChart size={14} /> Key Strategies</h4>
                <ul>{type.keyStrategies.map(s => <li key={s}>{s}</li>)}</ul>
              </div>
              <div className="modal-section">
                <h4><Activity size={14} /> Tools & Indicators</h4>
                <div className="tag-list">{type.tools.map(t => <span key={t} className="tag" style={{ borderColor: type.color + '44', color: type.color }}>{t}</span>)}</div>
              </div>
              <div className="modal-section">
                <h4><CheckCircle size={14} /> Best For</h4>
                <div className="tag-list">{type.bestFor.map(b => <span key={b} className="tag tag-neutral">{b}</span>)}</div>
              </div>
            </div>

            {/* Right column */}
            <div className="modal-col">
              <div className="modal-section two-col-list">
                <div>
                  <h4 className="green-head">✓ Pros</h4>
                  <ul>{type.pros.map(p => <li key={p} className="pro-item">{p}</li>)}</ul>
                </div>
                <div>
                  <h4 className="red-head">✗ Cons</h4>
                  <ul>{type.cons.map(c => <li key={c} className="con-item">{c}</li>)}</ul>
                </div>
              </div>

              <div className="modal-section tip-box" style={{ borderColor: type.color + '55', background: type.color + '0d' }}>
                <h4><Info size={14} /> Pro Tip</h4>
                <p>{type.tips}</p>
              </div>

              {/* Order form */}
              <div className="modal-section order-form-section">
                <h4><Send size={14} /> Place {type.short} Order</h4>
                <form className="modal-order-form" onSubmit={handleSubmit}>
                  <div className="mof-row">
                    <div className="mof-group">
                      <label>Symbol</label>
                      <input value={formData.symbol} onChange={e => setFormData(f => ({ ...f, symbol: e.target.value }))} placeholder="AAPL" required />
                    </div>
                    <div className="mof-group">
                      <label>Side</label>
                      <select value={formData.side} onChange={e => setFormData(f => ({ ...f, side: e.target.value }))}>
                        <option>BUY</option>
                        <option>SELL</option>
                      </select>
                    </div>
                  </div>
                  <div className="mof-row">
                    <div className="mof-group">
                      <label>Quantity</label>
                      <input type="number" value={formData.quantity} onChange={e => setFormData(f => ({ ...f, quantity: e.target.value }))} placeholder="100" required min="1" />
                    </div>
                    <div className="mof-group">
                      <label>Price ($)</label>
                      <input type="number" step="0.01" value={formData.price} onChange={e => setFormData(f => ({ ...f, price: e.target.value }))} placeholder="150.00" required min="0.01" />
                    </div>
                  </div>
                  <div className="mof-group">
                    <label>Order Type</label>
                    <select value={formData.orderType} onChange={e => setFormData(f => ({ ...f, orderType: e.target.value }))}>
                      {type.orderTypes.map(ot => <option key={ot}>{ot}</option>)}
                    </select>
                  </div>
                  {msg && (
                    <div className={`mof-msg ${msg.ok ? 'mof-ok' : 'mof-err'}`}>
                      {msg.ok ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                      {msg.text}
                    </div>
                  )}
                  <button type="submit" className="btn-place" style={{ background: type.gradient }} disabled={submitting}>
                    {submitting ? 'Placing…' : <><Send size={14} /> Place {formData.side} Order</>}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────
   Main Page
────────────────────────────────────────────── */
export default function TradingTypes() {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');
  const [compareList, setCompareList] = useState([]);
  const [showCompare, setShowCompare] = useState(false);

  const FILTERS = ['All', 'Low Risk', 'Short-Term', 'Long-Term', 'Automated'];
  const filterMap = {
    All: () => true,
    'Low Risk': t => t.riskLevel <= 2,
    'Short-Term': t => ['intraday', 'scalp', 'swing', 'momentum'].includes(t.id),
    'Long-Term': t => ['position', 'delivery', 'fundamental'].includes(t.id),
    'Automated': t => t.id === 'algorithmic',
  };

  const filtered = TRADING_TYPES.filter(filterMap[filter]);

  const toggleCompare = (type) => {
    setCompareList(prev =>
      prev.find(t => t.id === type.id)
        ? prev.filter(t => t.id !== type.id)
        : prev.length < 3 ? [...prev, type] : prev
    );
  };

  return (
    <div className="tt-page">
      {/* Hero */}
      <div className="tt-hero">
        <h1 className="page-title">Trading Styles</h1>
        <p className="tt-hero-sub">
          Explore 8 distinct trading methodologies — from ultra-fast scalping to
          long-horizon fundamental investing. Find your edge.
        </p>
      </div>

      {/* Filter bar */}
      <div className="tt-filterbar">
        <div className="tt-filters">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`tt-filter ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >{f}</button>
          ))}
        </div>
        {compareList.length >= 2 && (
          <button className="compare-btn" onClick={() => setShowCompare(true)}>
            Compare {compareList.length} Styles
          </button>
        )}
      </div>

      {/* Quick-select compare chips */}
      {compareList.length > 0 && (
        <div className="compare-tray">
          <span className="compare-tray-label">Comparing:</span>
          {compareList.map(t => (
            <span key={t.id} className="compare-chip" style={{ borderColor: t.color, color: t.color }}>
              {t.label}
              <button onClick={() => toggleCompare(t)}><X size={10} /></button>
            </span>
          ))}
          <span className="compare-tray-hint">{compareList.length < 3 ? `Select up to ${3 - compareList.length} more` : 'Max 3 selected'}</span>
        </div>
      )}

      {/* Cards Grid */}
      <div className="tt-grid">
        {filtered.map(type => (
          <div key={type.id} className="tt-card-wrap">
            <TypeCard type={type} onSelect={setSelected} />
            <button
              className={`compare-toggle ${compareList.find(t => t.id === type.id) ? 'active' : ''}`}
              onClick={() => toggleCompare(type)}
              style={compareList.find(t => t.id === type.id) ? { background: type.color + '33', borderColor: type.color, color: type.color } : {}}
            >
              {compareList.find(t => t.id === type.id) ? '✓ Selected' : '+ Compare'}
            </button>
          </div>
        ))}
      </div>

      {/* Detail Modal */}
      {selected && <DetailModal type={selected} onClose={() => setSelected(null)} />}

      {/* Compare Modal */}
      {showCompare && compareList.length >= 2 && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCompare(false)}>
          <div className="compare-modal">
            <div className="compare-modal-header">
              <h2>Style Comparison</h2>
              <button onClick={() => setShowCompare(false)}><X size={20} /></button>
            </div>
            <div className="compare-table-wrap">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>Attribute</th>
                    {compareList.map(t => (
                      <th key={t.id} style={{ color: t.color }}>{t.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Timeframe', t => t.timeframe],
                    ['Capital Required', t => t.capitalReq],
                    ['Risk Level', t => <RatingDots value={t.riskLevel} color={t.color} />],
                    ['Return Potential', t => <RatingDots value={t.returnPotential} color={t.color} />],
                    ['Complexity', t => <RatingDots value={t.complexity} color={t.color} />],
                    ['Best Markets', t => t.bestFor.join(', ')],
                    ['Order Types', t => t.orderTypes.join(', ')],
                  ].map(([label, fn]) => (
                    <tr key={label}>
                      <td className="compare-attr">{label}</td>
                      {compareList.map(t => <td key={t.id}>{fn(t)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
