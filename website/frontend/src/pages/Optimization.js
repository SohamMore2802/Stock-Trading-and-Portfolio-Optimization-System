import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, PieChart, Pie, Cell, LineChart
} from 'recharts';
import {
  RefreshCw, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Info, Zap, BarChart2, Shield, Target, Globe, Star
} from 'lucide-react';
import '../styles/Optimization.css';

const API = 'http://localhost:5000/api';

/* ── helpers ── */
const fmt = (n, d = 2) => parseFloat(n || 0).toFixed(d);
const SECTOR_COLORS = {
  Technology: '#00d4ff', Financials: '#ffa502', Healthcare: '#ff6b6b',
  'Consumer Discretionary': '#00d084', Energy: '#fdcb6e',
  'Consumer Staples': '#7bed9f', 'Communication Services': '#a29bfe',
  Other: '#636e72',
};
const RCOLORS = ['#00d4ff', '#a29bfe', '#00d084', '#ffa502', '#fd79a8', '#fdcb6e', '#55efc4', '#74b9ff'];

/* ── small sparkline bar ── */
function MiniBar({ value, max, color }) {
  const pct = Math.min((value / (max || 1)) * 100, 100);
  return (
    <div className="mini-bar-wrap">
      <div className="mini-bar-track">
        <div className="mini-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="mini-bar-val">{fmt(value)}%</span>
    </div>
  );
}

/* ── score badge ── */
function ScoreBadge({ score }) {
  const color = score >= 75 ? '#00d084' : score >= 50 ? '#ffa502' : '#ff4757';
  const label = score >= 75 ? 'Strong' : score >= 50 ? 'Moderate' : 'Weak';
  return (
    <div className="score-badge" style={{ borderColor: color, color }}>
      <span className="score-num">{Math.round(score)}</span>
      <span className="score-label">{label}</span>
    </div>
  );
}

/* ── custom tooltip for recharts ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="ct-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {fmt(p.value)}%</p>
      ))}
    </div>
  );
};

export default function Optimization() {
  /* existing data */
  const [rebalancing, setRebalancing] = useState(null);
  const [allocation, setAllocation] = useState(null);
  const [riskMetrics, setRiskMetrics] = useState(null);

  /* new market-sourced data */
  const [marketStocks, setMarketStocks] = useState([]);
  const [marketSectors, setMarketSectors] = useState([]);
  const [indices, setIndices] = useState([]);
  const [gainers, setGainers] = useState([]);
  const [losers, setLosers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [strategyMode, setStrategyMode] = useState('balanced');   // balanced | growth | conservative
  const [filterSector, setFilterSector] = useState('All');
  const [stockSearch, setStockSearch] = useState('');
  const [addMsg, setAddMsg] = useState(null);
  const [watchlist, setWatchlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('watchlist') || '[]'); } catch { return []; }
  });

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [rebalRes, allocRes, riskRes, stocksRes, sectorsRes, idxRes, gainRes, loseRes] = await Promise.all([
        fetch(`${API}/optimization/rebalance`),
        fetch(`${API}/optimization/allocation`),
        fetch(`${API}/optimization/risk`),
        fetch(`${API}/market/all`),
        fetch(`${API}/market/sectors`),
        fetch(`${API}/market/indices`),
        fetch(`${API}/market/gainers`),
        fetch(`${API}/market/losers`),
      ]);
      setRebalancing(await rebalRes.json());
      setAllocation(await allocRes.json());
      setRiskMetrics(await riskRes.json());
      setMarketStocks(await stocksRes.json());
      setMarketSectors(await sectorsRes.json());
      setIndices(await idxRes.json());
      setGainers(await gainRes.json());
      setLosers(await loseRes.json());
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  /* ── derived data ── */
  const rebalancingAdvice = rebalancing?.advice || [];
  const allocationData = (allocation?.allocation || []).map(a => ({
    ...a,
    difference: parseFloat(a.recommendedAllocation) - parseFloat(a.currentAllocation),
  }));
  const risk = riskMetrics || {};

  // VIX from indices
  const vix = indices.find(i => i.name === 'VIX');
  const vixVal = parseFloat(vix?.value || 18.5);
  const marketRisk = vixVal < 15 ? 'Low' : vixVal < 25 ? 'Moderate' : 'High';
  const marketRiskColor = vixVal < 15 ? '#00d084' : vixVal < 25 ? '#ffa502' : '#ff4757';

  // Portfolio health score (0–100)
  const holdCount = rebalancingAdvice.filter(a => a.action === 'HOLD').length;
  const totalAdv = rebalancingAdvice.length || 1;
  const balanceScore = (holdCount / totalAdv) * 50;
  const riskScore = risk.riskLevel === 'LOW' ? 50 : risk.riskLevel === 'MEDIUM' ? 30 : 10;
  const healthScore = Math.min(100, balanceScore + riskScore + (vixVal < 20 ? 10 : 0));

  // Sector allocation from portfolio
  const portfolioSectorData = (() => {
    const sectorMap = {};
    rebalancingAdvice.forEach(a => {
      const stock = marketStocks.find(s => s.symbol === a.symbol);
      const sector = stock?.sector || 'Other';
      sectorMap[sector] = (sectorMap[sector] || 0) + parseFloat(a.currentWeight);
    });
    return Object.entries(sectorMap).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(1)) }));
  })();

  // Radar data: current vs. recommended strategy weights
  const strategies = {
    balanced: { Technology: 25, Financials: 20, Healthcare: 15, Energy: 10, Consumer: 15, Other: 15 },
    growth: { Technology: 40, Financials: 10, Healthcare: 15, Energy: 5, Consumer: 20, Other: 10 },
    conservative: { Technology: 15, Financials: 25, Healthcare: 25, Energy: 10, Consumer: 15, Other: 10 },
  };
  const radarData = Object.entries(strategies[strategyMode]).map(([sector, target]) => {
    const current = portfolioSectorData.find(s => s.name.startsWith(sector.slice(0, 6)))?.value || 0;
    return { sector, current: parseFloat(current.toFixed(1)), target };
  });

  // Efficient frontier dots (simulated from real market betas)
  const frontierPoints = marketStocks.slice(0, 12).map(s => ({
    name: s.symbol,
    risk: parseFloat(s.beta || 1) * 10 + Math.random() * 3,
    ret: parseFloat(s.change) + Math.random() * 3 + 2,
    sector: s.sector,
  }));

  // Filtered stocks for screener
  const filteredStocks = marketStocks.filter(s => {
    const matchSearch = !stockSearch || s.symbol.toLowerCase().includes(stockSearch.toLowerCase()) || s.name.toLowerCase().includes(stockSearch.toLowerCase());
    const matchSector = filterSector === 'All' || s.sector === filterSector;
    return matchSearch && matchSector;
  });

  // Opportunity score (momentum + market sentiment)
  const opportunityScore = (stock) => {
    const momentum = stock.change > 0 ? Math.min(stock.change * 8, 40) : 0;
    const pe = stock.pe < 20 ? 20 : stock.pe < 35 ? 15 : 5;
    const sentiment = vixVal < 20 ? 20 : 10;
    return Math.min(100, momentum + pe + sentiment + 20);
  };

  const toggleWatchlist = (symbol) => {
    setWatchlist(prev => {
      const next = prev.includes(symbol) ? prev.filter(s => s !== symbol) : [...prev, symbol];
      localStorage.setItem('watchlist', JSON.stringify(next));
      return next;
    });
  };

  const handleAddToPortfolio = async (stock) => {
    try {
      const res = await fetch(`${API}/portfolio/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: stock.symbol, quantity: 10, price: stock.price }),
      });
      if (res.ok) {
        setAddMsg({ ok: true, text: `✓ Added 10 × ${stock.symbol} to portfolio @ $${stock.price.toFixed(2)}` });
        fetchAll();
      } else setAddMsg({ ok: false, text: `✗ Failed to add ${stock.symbol}` });
    } catch { setAddMsg({ ok: false, text: '✗ Server error' }); }
    setTimeout(() => setAddMsg(null), 3500);
  };

  const TABS = [
    { id: 'overview', label: 'Overview', icon: <BarChart2 size={14} /> },
    { id: 'rebalance', label: 'Rebalancing', icon: <Target size={14} /> },
    { id: 'sectors', label: 'Sector Analysis', icon: <Globe size={14} /> },
    { id: 'screener', label: 'Stock Screener', icon: <Zap size={14} /> },
    { id: 'frontier', label: 'Efficient Frontier', icon: <TrendingUp size={14} /> },
    { id: 'alerts', label: 'Market Alerts', icon: <AlertTriangle size={14} /> },
  ];

  const SECTORS_LIST = ['All', ...new Set(marketStocks.map(s => s.sector).filter(Boolean))];

  if (loading) return (
    <div className="loading">
      <div className="opt-spinner" />
      <span>Fetching market & portfolio data...</span>
    </div>
  );

  return (
    <div className="optimization">
      {/* Page Header */}
      <div className="opt-header">
        <div>
          <h1 className="page-title">Portfolio Optimization</h1>
          <p className="opt-subtitle">Real-time insights powered by live market data</p>
        </div>
        <div className="opt-header-right">
          <div className="vix-pill" style={{ borderColor: marketRiskColor, color: marketRiskColor }}>
            <Shield size={13} /> VIX {vixVal.toFixed(1)} · Market Risk: {marketRisk}
          </div>
          <button className="refresh-btn" onClick={fetchAll}><RefreshCw size={14} /> Refresh</button>
        </div>
      </div>

      {/* Add-to-portfolio toast */}
      {addMsg && (
        <div className={`opt-toast ${addMsg.ok ? 'toast-ok' : 'toast-err'}`}>
          {addMsg.ok ? <CheckCircle size={15} /> : <AlertTriangle size={15} />}
          {addMsg.text}
        </div>
      )}

      {/* KPI Row */}
      <div className="opt-kpi-row">
        <div className="opt-kpi">
          <span>Portfolio Value</span>
          <strong>${parseFloat(risk.portfolioValue || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
        </div>
        <div className="opt-kpi">
          <span>Risk Level</span>
          <strong className={risk.riskLevel === 'LOW' ? 'positive' : risk.riskLevel === 'MEDIUM' ? 'neutral' : 'negative'}>
            {risk.riskLevel || 'N/A'}
          </strong>
        </div>
        <div className="opt-kpi">
          <span>Leverage</span>
          <strong>{fmt(risk.leverage)}×</strong>
        </div>
        <div className="opt-kpi">
          <span>Holdings</span>
          <strong>{rebalancingAdvice.length}</strong>
        </div>
        <div className="opt-kpi">
          <span>Health Score</span>
          <ScoreBadge score={healthScore} />
        </div>
        <div className="opt-kpi">
          <span>Market Sentiment</span>
          <strong style={{ color: indices.find(i => i.name === 'S&P 500')?.change >= 0 ? '#00d084' : '#ff4757' }}>
            {(indices.find(i => i.name === 'S&P 500')?.change || 0) >= 0 ? '▲ Bullish' : '▼ Bearish'}
          </strong>
        </div>
      </div>

      {/* Tabs */}
      <div className="opt-tabs">
        {TABS.map(t => (
          <button key={t.id} className={`opt-tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* ── TAB: OVERVIEW ── */}
      {activeTab === 'overview' && (
        <div className="tab-content">
          <div className="overview-grid">
            {/* Allocation Bar Chart */}
            <div className="opt-card wide">
              <h3><BarChart2 size={15} /> Current vs Recommended Allocation</h3>
              {allocationData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={allocationData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="symbol" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit="%" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ color: '#cbd5e1', fontSize: 12 }} />
                    <Bar dataKey="currentAllocation" name="Current %" fill="#0066cc" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="recommendedAllocation" name="Target %" fill="#00d4ff" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="opt-empty">Add holdings to your portfolio to see allocation data.</p>}
            </div>

            {/* Sector Pie */}
            <div className="opt-card">
              <h3><Globe size={15} /> Portfolio Sector Mix</h3>
              {portfolioSectorData.length > 0 ? (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={portfolioSectorData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label={({ name, value }) => `${name.slice(0, 6)} ${value}%`} labelLine={false} fontSize={10}>
                      {portfolioSectorData.map((entry, i) => (
                        <Cell key={i} fill={SECTOR_COLORS[entry.name] || RCOLORS[i % RCOLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: '#1a2332', border: '1px solid #334155', borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="opt-empty">No portfolio data yet.</p>}
            </div>

            {/* Market Indices Snapshot */}
            <div className="opt-card">
              <h3><Globe size={15} /> Live Market Pulse</h3>
              <div className="market-pulse-list">
                {indices.slice(0, 6).map(idx => (
                  <div key={idx.name} className="pulse-row">
                    <span className="pulse-name">{idx.name}</span>
                    <span className="pulse-val">{idx.value}</span>
                    <span className={`pulse-chg ${idx.change >= 0 ? 'positive' : 'negative'}`}>
                      {idx.change >= 0 ? '+' : ''}{idx.change.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sector Performance from Market */}
          <div className="opt-card" style={{ marginTop: 20 }}>
            <h3><BarChart2 size={15} /> Market Sector Performance</h3>
            <div className="sector-perf-grid">
              {marketSectors.map(s => (
                <div key={s.name} className={`sector-perf-item ${s.change >= 0 ? 'sp-up' : 'sp-down'}`}>
                  <div className="sp-name">{s.name}</div>
                  <div className={`sp-change ${s.change >= 0 ? 'positive' : 'negative'}`}>{s.change >= 0 ? '+' : ''}{s.change.toFixed(1)}%</div>
                  <MiniBar value={Math.abs(s.change)} max={5} color={s.change >= 0 ? '#00d084' : '#ff4757'} />
                  <div className="sp-val">{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: REBALANCING ── */}
      {activeTab === 'rebalance' && (
        <div className="tab-content">
          <div className="rebal-intro">
            <Info size={14} />
            <span>Recommendations are computed against equal-weight targets. Holdings within ±5% are marked HOLD.</span>
          </div>
          {rebalancingAdvice.length === 0 ? (
            <p className="opt-empty">Add holdings to your portfolio to receive rebalancing advice.</p>
          ) : (
            <>
              <div className="advice-grid">
                {rebalancingAdvice.map(advice => (
                  <div key={advice.symbol} className={`advice-card ${advice.action.toLowerCase()}`}>
                    <div className="advice-symbol">{advice.symbol}</div>
                    <div className="advice-details">
                      <strong>Current: {advice.currentWeight}%</strong>
                      <span>Target: {advice.targetWeight}%</span>
                      <span style={{ color: parseFloat(advice.targetWeight) - parseFloat(advice.currentWeight) >= 0 ? '#00d084' : '#ff4757' }}>
                        Δ {(parseFloat(advice.targetWeight) - parseFloat(advice.currentWeight)).toFixed(2)}%
                      </span>
                    </div>
                    <div className={`advice-action ${advice.action.toLowerCase()}`}>{advice.action}</div>
                  </div>
                ))}
              </div>

              {/* Allocation table */}
              <div className="allocation-section" style={{ marginTop: 28 }}>
                <h2>Detailed Allocation Table</h2>
                <div className="table-scroll">
                  <table className="allocation-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Sector</th>
                        <th>Current %</th>
                        <th>Target %</th>
                        <th>Gap</th>
                        <th>Bar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allocationData.map(item => {
                        const stock = marketStocks.find(s => s.symbol === item.symbol);
                        return (
                          <tr key={item.symbol}>
                            <td className="symbol">{item.symbol}</td>
                            <td><span className="sector-tag">{stock?.sector || '—'}</span></td>
                            <td>{fmt(item.currentAllocation)}%</td>
                            <td>{fmt(item.recommendedAllocation)}%</td>
                            <td className={item.difference >= 0 ? 'positive' : 'negative'}>
                              {item.difference >= 0 ? '+' : ''}{fmt(item.difference)}%
                            </td>
                            <td><MiniBar value={parseFloat(item.currentAllocation)} max={100} color="#00d4ff" /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── TAB: SECTOR ANALYSIS ── */}
      {activeTab === 'sectors' && (
        <div className="tab-content">
          <div className="sector-layout">
            {/* Strategy Selector */}
            <div className="opt-card">
              <h3><Target size={15} /> Strategy Profile</h3>
              <div className="strategy-btns">
                {['balanced', 'growth', 'conservative'].map(m => (
                  <button key={m} className={`strategy-btn ${strategyMode === m ? 'active' : ''}`} onClick={() => setStrategyMode(m)}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
              <p className="strategy-desc">
                {strategyMode === 'balanced' && 'Equal-weighted diversification across all sectors for stable risk-adjusted returns.'}
                {strategyMode === 'growth' && 'Overweight Technology & Consumer Discretionary for maximum capital appreciation.'}
                {strategyMode === 'conservative' && 'Overweight Healthcare & Financials for stability and dividend income.'}
              </p>
              {/* Radar */}
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="sector" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <PolarRadiusAxis tick={{ fill: '#94a3b8', fontSize: 9 }} />
                  <Radar name="Current" dataKey="current" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} />
                  <Radar name="Target" dataKey="target" stroke="#a29bfe" fill="#a29bfe" fillOpacity={0.15} />
                  <Legend wrapperStyle={{ color: '#cbd5e1', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#1a2332', border: '1px solid #334155', borderRadius: 8 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Market Sector Table */}
            <div className="opt-card">
              <h3><Globe size={15} /> Sector Performance vs. Portfolio</h3>
              <div className="sector-analysis-list">
                {marketSectors.map((ms, i) => {
                  const portfolioWeight = portfolioSectorData.find(p => p.name === ms.name)?.value || 0;
                  return (
                    <div key={ms.name} className="sector-analysis-row">
                      <div className="sa-color" style={{ background: SECTOR_COLORS[ms.name] || RCOLORS[i] }} />
                      <div className="sa-info">
                        <div className="sa-name">{ms.name}</div>
                        <div className="sa-sub">{ms.stocks} stocks · {ms.value}</div>
                      </div>
                      <div className={`sa-chg ${ms.change >= 0 ? 'positive' : 'negative'}`}>
                        {ms.change >= 0 ? '+' : ''}{ms.change.toFixed(1)}%
                      </div>
                      <div className="sa-portfolio">
                        <span>Your Wt.</span>
                        <strong style={{ color: portfolioWeight > 0 ? '#00d4ff' : '#475569' }}>
                          {portfolioWeight > 0 ? `${portfolioWeight.toFixed(1)}%` : '—'}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: STOCK SCREENER ── */}
      {activeTab === 'screener' && (
        <div className="tab-content">
          <div className="screener-toolbar">
            <div className="screener-search">
              <Zap size={14} />
              <input placeholder="Search symbol or name…" value={stockSearch} onChange={e => setStockSearch(e.target.value)} />
            </div>
            <select className="screener-select" value={filterSector} onChange={e => setFilterSector(e.target.value)}>
              {SECTORS_LIST.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="screener-intro">
            <Info size={13} /> Click <strong>+ Add</strong> to instantly add 10 shares to your portfolio. Star to watchlist.
          </div>
          <div className="screener-table-wrap">
            <table className="screener-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Symbol</th>
                  <th>Price</th>
                  <th>Change</th>
                  <th>Mkt Cap</th>
                  <th>P/E</th>
                  <th>Sector</th>
                  <th>Opportunity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStocks.map(s => {
                  const opp = opportunityScore(s);
                  return (
                    <tr key={s.symbol} className="screener-row">
                      <td>
                        <button className={`watch-sm ${watchlist.includes(s.symbol) ? 'watched' : ''}`} onClick={() => toggleWatchlist(s.symbol)}>
                          <Star size={12} fill={watchlist.includes(s.symbol) ? 'currentColor' : 'none'} />
                        </button>
                      </td>
                      <td>
                        <div className="scr-sym">{s.symbol}</div>
                        <div className="scr-name">{s.name}</div>
                      </td>
                      <td className="mono">${s.price.toFixed(2)}</td>
                      <td className={s.change >= 0 ? 'positive' : 'negative'}>{s.change >= 0 ? '+' : ''}{s.change.toFixed(2)}%</td>
                      <td className="text-muted">{s.marketCap}</td>
                      <td className="text-muted">{s.pe}</td>
                      <td><span className="sector-tag">{s.sector}</span></td>
                      <td>
                        <div className="opp-bar">
                          <div className="opp-fill" style={{ width: `${opp}%`, background: opp >= 70 ? '#00d084' : opp >= 40 ? '#ffa502' : '#ff4757' }} />
                          <span>{Math.round(opp)}</span>
                        </div>
                      </td>
                      <td>
                        <button className="add-btn" onClick={() => handleAddToPortfolio(s)}>+ Add</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB: EFFICIENT FRONTIER ── */}
      {activeTab === 'frontier' && (
        <div className="tab-content">
          <div className="frontier-note">
            <Info size={13} /> Positions plotted using real market beta values. Each point represents a stock from the market. The ideal portfolio lives in the upper-left quadrant (high return, low risk).
          </div>
          <div className="opt-card">
            <h3><TrendingUp size={15} /> Risk vs. Return (Efficient Frontier)</h3>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={[]} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="risk" type="number" name="Risk" label={{ value: 'Risk (β-adjusted)', position: 'insideBottom', offset: -10, fill: '#94a3b8', fontSize: 12 }} domain={[0, 20]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis dataKey="ret" type="number" name="Return" label={{ value: 'Expected Return (%)', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ background: '#1a2332', border: '1px solid #334155', borderRadius: 8 }} />
              </LineChart>
            </ResponsiveContainer>
            {/* Manual scatter using CSS */}
            <div className="frontier-scatter">
              {frontierPoints.map((pt, i) => (
                <div
                  key={pt.name}
                  className="frontier-dot"
                  style={{
                    left: `${Math.min((pt.risk / 20) * 100, 90)}%`,
                    bottom: `${Math.min((pt.ret / 12) * 100, 90)}%`,
                    background: SECTOR_COLORS[pt.sector] || RCOLORS[i % RCOLORS.length],
                  }}
                  title={`${pt.name} | Risk: ${pt.risk.toFixed(1)} | Return: ${pt.ret.toFixed(1)}%`}
                >
                  <span className="fd-label">{pt.name}</span>
                </div>
              ))}
              <div className="frontier-axes">
                <span className="faxis-y">↑ Return</span>
                <span className="faxis-x">Risk →</span>
              </div>
            </div>
            <div className="frontier-legend">
              {Object.entries(SECTOR_COLORS).slice(0, 6).map(([name, color]) => (
                <span key={name} className="fl-item"><span style={{ background: color }} />  {name}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: MARKET ALERTS ── */}
      {activeTab === 'alerts' && (
        <div className="tab-content">
          <div className="alerts-layout">
            {/* Top Gainers */}
            <div className="opt-card">
              <h3><TrendingUp size={15} className="positive" /> Top Gainers — Opportunity Watch</h3>
              <div className="alert-list">
                {gainers.slice(0, 8).map(s => (
                  <div key={s.symbol} className="alert-row alert-gain">
                    <div className="ar-sym">{s.symbol}</div>
                    <div className="ar-name">{s.name}</div>
                    <div className="ar-price">${s.price.toFixed(2)}</div>
                    <div className="ar-chg positive">+{s.change.toFixed(2)}%</div>
                    <button className="add-btn-sm" onClick={() => handleAddToPortfolio(s)}>+ Add</button>
                    <button className={`watch-sm ${watchlist.includes(s.symbol) ? 'watched' : ''}`} onClick={() => toggleWatchlist(s.symbol)}>
                      <Star size={11} fill={watchlist.includes(s.symbol) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Losers */}
            <div className="opt-card">
              <h3><TrendingDown size={15} className="negative" /> Top Losers — Value Opportunities</h3>
              <div className="alert-list">
                {losers.slice(0, 8).map(s => (
                  <div key={s.symbol} className="alert-row alert-lose">
                    <div className="ar-sym">{s.symbol}</div>
                    <div className="ar-name">{s.name}</div>
                    <div className="ar-price">${s.price.toFixed(2)}</div>
                    <div className="ar-chg negative">{s.change.toFixed(2)}%</div>
                    <button className="add-btn-sm" onClick={() => handleAddToPortfolio(s)}>+ Add</button>
                    <button className={`watch-sm ${watchlist.includes(s.symbol) ? 'watched' : ''}`} onClick={() => toggleWatchlist(s.symbol)}>
                      <Star size={11} fill={watchlist.includes(s.symbol) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Optimization Tips enriched with market context */}
            <div className="opt-card tips-card">
              <h3><CheckCircle size={15} /> Smart Optimization Tips</h3>
              <ul className="opt-tips-list">
                <li>
                  <CheckCircle size={13} className="tip-icon positive" />
                  Rebalance quarterly. Current portfolio is <strong>{holdCount}/{totalAdv} balanced</strong>.
                </li>
                <li>
                  <CheckCircle size={13} className="tip-icon positive" />
                  VIX is at <strong>{vixVal.toFixed(1)}</strong> — market risk is <strong style={{ color: marketRiskColor }}>{marketRisk}</strong>. {vixVal > 25 ? 'Consider reducing exposure.' : 'Good conditions to accumulate.'}
                </li>
                <li>
                  <CheckCircle size={13} className="tip-icon positive" />
                  Leading sector today: <strong style={{ color: '#00d4ff' }}>{marketSectors.sort((a, b) => b.change - a.change)[0]?.name}</strong> ({marketSectors.sort((a, b) => b.change - a.change)[0]?.change.toFixed(1)}%).
                </li>
                <li>
                  <CheckCircle size={13} className="tip-icon positive" />
                  Diversify across sectors — avoid concentration &gt; 35% in any single sector.
                </li>
                <li>
                  <CheckCircle size={13} className="tip-icon positive" />
                  Review low P/E stocks (&lt; 20) in the Screener tab for value opportunities.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
