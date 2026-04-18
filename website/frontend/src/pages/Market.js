import React, { useEffect, useState, useCallback } from 'react';
import {
  TrendingUp, TrendingDown, Search, RefreshCw, Star,
  BarChart2, Newspaper, Activity, Globe, ChevronUp, ChevronDown,
  Zap, Eye
} from 'lucide-react';
import {
  ResponsiveContainer, ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Line
} from 'recharts';
import '../styles/Market.css';

const API = 'http://localhost:5000/api/analytics';

const TABS = [
  { id: 'trending', label: 'Trending', icon: <Zap size={15} /> },
  { id: 'all', label: 'All Stocks', icon: <BarChart2 size={15} /> },
  { id: 'gainers', label: 'Top Gainers', icon: <TrendingUp size={15} /> },
  { id: 'losers', label: 'Top Losers', icon: <TrendingDown size={15} /> },
  { id: 'watchlist', label: 'Watchlist', icon: <Star size={15} /> }
];

const SECTORS = [
  'All',
  'Technology',
  'Healthcare',
  'Financials',
  'Consumer Discretionary',
  'Energy',
  'Consumer Staples',
  'Communication Services'
];

const formatNumber = (value, digits = 2) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 'N/A';

  return numericValue.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
};

const formatCompact = (value) => {
  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) return 'N/A';

  return new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(numericValue);
};

const normalizeStock = (stock = {}) => ({
  symbol: stock.symbol || 'N/A',
  name: stock.name || stock.companyName || 'Unknown Company',
  price: Number(stock.price) || 0,
  change: Number(stock.change) || 0,
  volume: Number(stock.volume) || 0,
  marketCap: Number(stock.marketCap) || 0,
  pe: Number(stock.pe) || 0,
  sector: stock.sector || 'Unclassified',
  sparkline: Array.isArray(stock.sparkline)
    ? stock.sparkline.map((point) => Number(point)).filter((point) => Number.isFinite(point))
    : [],
  dayRange: stock.dayRange || stock.range || 'Day range unavailable'
});

const normalizeIndex = (item = {}) => ({
  name: item.name || item.symbol || 'Index',
  value: formatNumber(item.value ?? item.price ?? 0),
  change: Number(item.change) || 0
});

const normalizeSector = (sector = {}) => ({
  name: sector.name || sector.sector || 'Unknown',
  change: Number(sector.change) || 0,
  value: Number(sector.value ?? sector.marketCap ?? 0)
});

const normalizeNews = (item = {}, index = 0) => ({
  id: item.id || `${item.title || item.headline || 'news'}-${index}`,
  title: item.title || item.headline || 'Market update',
  source: item.source || 'Newswire',
  time: item.time || item.publishedAt || 'Recently',
  sentiment: item.sentiment || 'neutral',
  tags: Array.isArray(item.tags) ? item.tags : []
});

const normalizeCandles = (rows) => (
  Array.isArray(rows)
    ? rows.map((row) => ({
        date: row.date || row.timestamp || '',
        close: Number(row.close) || 0,
        volume: Number(row.volume) || 0
      }))
    : []
);

function Sparkline({ data, positive }) {
  if (!data || data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 32;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return `${x},${y}`;
  }).join(' ');
  const color = positive ? '#00d084' : '#ff4757';

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="sparkline-svg">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

function IndicesTicker({ indices }) {
  if (!indices.length) return null;

  const doubled = [...indices, ...indices];

  return (
    <div className="indices-ticker-wrap">
      <div className="indices-ticker">
        {doubled.map((idx, i) => (
          <span key={`${idx.name}-${i}`} className="ticker-item">
            <span className="ticker-name">{idx.name}</span>
            <span className="ticker-value">{idx.value}</span>
            <span className={`ticker-change ${idx.change >= 0 ? 'up' : 'down'}`}>
              {idx.change >= 0 ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              {Math.abs(idx.change).toFixed(2)}%
            </span>
            <span className="ticker-sep">|</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Market() {
  const [tab, setTab] = useState('trending');
  const [stocks, setStocks] = useState([]);
  const [indices, setIndices] = useState([]);
  const [sectors, setSectors] = useState([]);
  const [news, setNews] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [watchlist, setWatchlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('watchlist') || '[]');
    } catch {
      return [];
    }
  });
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [viewMode, setViewMode] = useState('table');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('symbol');
  const [sortDir, setSortDir] = useState('asc');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);

    try {
      const [idxRes, secRes, newsRes, chartRes] = await Promise.all([
        fetch('http://localhost:5000/api/market/indices').catch(() => ({ json: async () => [] })),
        fetch('http://localhost:5000/api/market/sectors').catch(() => ({ json: async () => [] })),
        fetch('http://localhost:5000/api/market/news').catch(() => ({ json: async () => [] })),
        fetch(`${API}/candlestick?symbol=SPY&days=30`).catch(() => ({ json: async () => [] }))
      ]);

      setIndices((await idxRes.json()).map(normalizeIndex));
      setSectors((await secRes.json()).map(normalizeSector));
      setNews((await newsRes.json()).map(normalizeNews));
      setChartData(normalizeCandles(await chartRes.json()));
    } catch (error) {
      console.error(error);
    }

    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  const fetchStocks = useCallback(async () => {
    try {
      let url;

      if (tab === 'trending') {
        url = 'http://localhost:5000/api/market/trending';
      } else if (tab === 'gainers') {
        url = 'http://localhost:5000/api/market/gainers';
      } else if (tab === 'losers') {
        url = 'http://localhost:5000/api/market/losers';
      } else if (tab === 'watchlist') {
        url = 'http://localhost:5000/api/market/all';
      } else {
        url = `http://localhost:5000/api/market/all?search=${encodeURIComponent(search)}&sector=${encodeURIComponent(sectorFilter)}`;
      }

      const res = await fetch(url).catch(() => ({ json: async () => [] }));
      let data = await res.json();
      data = Array.isArray(data) ? data.map(normalizeStock) : [];

      if (tab === 'watchlist') {
        data = data.filter((stock) => watchlist.includes(stock.symbol));
      }

      setStocks(data);
    } catch (error) {
      console.error(error);
      setStocks([]);
    }
  }, [tab, search, sectorFilter, watchlist]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    fetchStocks();
  }, [fetchStocks]);

  const toggleWatchlist = (symbol) => {
    setWatchlist((prev) => {
      const next = prev.includes(symbol)
        ? prev.filter((entry) => entry !== symbol)
        : [...prev, symbol];

      localStorage.setItem('watchlist', JSON.stringify(next));
      return next;
    });
  };

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortDir((dir) => (dir === 'asc' ? 'desc' : 'asc'));
      return;
    }

    setSortBy(col);
    setSortDir('asc');
  };

  const sortedStocks = [...stocks].sort((a, b) => {
    let av = a[sortBy];
    let bv = b[sortBy];

    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();

    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <span className="sort-neutral">^</span>;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  return (
    <div className="market">
      <div className="market-topbar">
        <div>
          <h1 className="page-title">Market Overview</h1>
          {lastUpdated && (
            <p className="market-updated">Last updated: {lastUpdated.toLocaleTimeString()}</p>
          )}
        </div>
        <button className="refresh-btn" onClick={() => { fetchAll(); fetchStocks(); }}>
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="market-chart-section">
        <div className="chart-container">
          <h2>S&amp;P 500 Index (SPY) - 30 Day Trend</h2>
          <ResponsiveContainer width="100%" height={400}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
              <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} minTickGap={24} />
              <YAxis yAxisId="price" tick={{ fill: '#94a3b8', fontSize: 11 }} width={60} />
              <YAxis yAxisId="volume" orientation="right" tick={{ fill: '#64748b', fontSize: 11 }} width={60} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: 8
                }}
              />
              <Bar yAxisId="volume" dataKey="volume" fill="#334155" opacity={0.45} radius={[4, 4, 0, 0]} />
              <Line
                yAxisId="price"
                type="monotone"
                dataKey="close"
                stroke="#00d4ff"
                strokeWidth={2}
                dot={false}
                name="Close"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <IndicesTicker indices={indices} />

      <div className="market-layout">
        <div className="market-main">
          <div className="market-tabs">
            {TABS.map((item) => (
              <button
                key={item.id}
                className={`market-tab ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.icon}
                {item.label}
                {item.id === 'watchlist' && watchlist.length > 0 && (
                  <span className="tab-badge">{watchlist.length}</span>
                )}
              </button>
            ))}
          </div>

          {(tab === 'all' || tab === 'trending') && (
            <div className="market-toolbar">
              <div className="search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search symbol or company..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {tab === 'all' && (
                <select
                  className="sector-select"
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value)}
                >
                  {SECTORS.map((sector) => (
                    <option key={sector} value={sector}>{sector}</option>
                  ))}
                </select>
              )}
              <div className="view-toggle">
                <button
                  className={viewMode === 'table' ? 'active' : ''}
                  onClick={() => setViewMode('table')}
                  title="Table view"
                >
                  <Activity size={15} />
                </button>
                <button
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                >
                  <Globe size={15} />
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="market-loading">
              <div className="spinner" />
              <span>Fetching market data...</span>
            </div>
          ) : sortedStocks.length === 0 ? (
            <div className="market-empty">
              <Eye size={40} />
              <p>{tab === 'watchlist' ? 'Your watchlist is empty. Star stocks to add them.' : 'No stocks found.'}</p>
            </div>
          ) : viewMode === 'grid' || tab === 'trending' ? (
            <div className="stock-grid">
              {sortedStocks.map((stock) => (
                <StockCard
                  key={stock.symbol}
                  stock={stock}
                  onWatchlist={toggleWatchlist}
                  isWatched={watchlist.includes(stock.symbol)}
                />
              ))}
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="stock-table">
                <thead>
                  <tr>
                    <th></th>
                    <th className="sortable" onClick={() => handleSort('symbol')}>Symbol <SortIcon col="symbol" /></th>
                    <th className="sortable text-right" onClick={() => handleSort('price')}>Price <SortIcon col="price" /></th>
                    <th className="sortable text-right" onClick={() => handleSort('change')}>Change <SortIcon col="change" /></th>
                    <th className="text-right">Volume</th>
                    <th className="text-right">Mkt Cap</th>
                    <th className="text-right">P/E</th>
                    <th>7D Chart</th>
                    <th>Sector</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedStocks.map((stock) => (
                    <StockRow
                      key={stock.symbol}
                      stock={stock}
                      onWatchlist={toggleWatchlist}
                      isWatched={watchlist.includes(stock.symbol)}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="market-sidebar">
          <div className="sidebar-panel">
            <h3 className="panel-title"><BarChart2 size={16} /> Sector Performance</h3>
            <SectorHeatmap sectors={sectors} />
          </div>

          <div className="sidebar-panel">
            <h3 className="panel-title"><Activity size={16} /> Market Pulse</h3>
            <div className="pulse-grid">
              {indices.slice(0, 4).map((idx) => (
                <div key={idx.name} className="pulse-item">
                  <span className="pulse-name">{idx.name}</span>
                  <span className="pulse-val">{idx.value}</span>
                  <span className={`pulse-chg ${idx.change >= 0 ? 'positive' : 'negative'}`}>
                    {idx.change >= 0 ? '+' : ''}{idx.change.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="sidebar-panel news-panel">
            <h3 className="panel-title"><Newspaper size={16} /> Market News</h3>
            <div className="news-list">
              {news.map((item) => <NewsCard key={item.id} item={item} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StockRow({ stock, onWatchlist, isWatched }) {
  return (
    <tr className="stock-row">
      <td>
        <button className={`watch-btn ${isWatched ? 'watched' : ''}`} onClick={() => onWatchlist(stock.symbol)}>
          <Star size={14} fill={isWatched ? 'currentColor' : 'none'} />
        </button>
      </td>
      <td>
        <div className="stock-id">
          <span className="stock-sym">{stock.symbol}</span>
          <span className="stock-name">{stock.name}</span>
        </div>
      </td>
      <td className="text-right mono">${formatNumber(stock.price)}</td>
      <td className={`text-right mono ${stock.change >= 0 ? 'positive' : 'negative'}`}>
        {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
      </td>
      <td className="text-right text-muted">{formatCompact(stock.volume)}</td>
      <td className="text-right text-muted">{formatCompact(stock.marketCap)}</td>
      <td className="text-right text-muted">{stock.pe ? formatNumber(stock.pe, 1) : 'N/A'}</td>
      <td className="sparkline-cell">
        <Sparkline data={stock.sparkline} positive={stock.change >= 0} />
      </td>
      <td>
        <span className="sector-badge">{stock.sector}</span>
      </td>
    </tr>
  );
}

function StockCard({ stock, onWatchlist, isWatched }) {
  const isPositive = stock.change >= 0;

  return (
    <div className={`stock-card ${isPositive ? 'card-up' : 'card-down'}`}>
      <div className="stock-card-top">
        <div>
          <div className="stock-card-sym">{stock.symbol}</div>
          <div className="stock-card-name">{stock.name}</div>
        </div>
        <button
          className={`watch-btn lg ${isWatched ? 'watched' : ''}`}
          onClick={() => onWatchlist(stock.symbol)}
          aria-label={`Toggle ${stock.symbol} watchlist`}
        >
          <Star size={16} fill={isWatched ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="stock-card-price">${formatNumber(stock.price)}</div>

      <div className="stock-card-mid">
        <div className={`change-badge ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          {isPositive ? '+' : ''}{formatNumber(stock.change)}%
        </div>
        <Sparkline data={stock.sparkline} positive={isPositive} />
      </div>

      <div className="stock-card-meta">
        <div>
          <span>Volume</span>
          <strong>{formatCompact(stock.volume)}</strong>
        </div>
        <div>
          <span>Market Cap</span>
          <strong>{formatCompact(stock.marketCap)}</strong>
        </div>
        <div>
          <span>P/E</span>
          <strong>{stock.pe ? formatNumber(stock.pe, 1) : 'N/A'}</strong>
        </div>
      </div>

      <div className="stock-card-range">
        {stock.sector} | {stock.dayRange}
      </div>
    </div>
  );
}

function SectorHeatmap({ sectors }) {
  if (!sectors.length) {
    return <div className="text-muted">Sector data unavailable.</div>;
  }

  const maxChange = sectors.reduce((max, sector) => Math.max(max, Math.abs(sector.change)), 0) || 1;

  return (
    <div className="sector-heatmap">
      {sectors.slice(0, 6).map((sector) => (
        <div
          key={sector.name}
          className={`sector-tile ${sector.change >= 0 ? 'tile-up' : 'tile-down'}`}
          style={{ '--intensity': Math.min(Math.abs(sector.change) / maxChange, 1) }}
        >
          <div className="sector-tile-name">{sector.name}</div>
          <div className={`sector-tile-change ${sector.change >= 0 ? 'positive' : 'negative'}`}>
            {sector.change >= 0 ? '+' : ''}{formatNumber(sector.change, 1)}%
          </div>
          <div className="sector-tile-value">{formatCompact(sector.value)}</div>
        </div>
      ))}
    </div>
  );
}

function NewsCard({ item }) {
  const sentimentClass = item.sentiment === 'positive'
    ? 'news-positive'
    : item.sentiment === 'negative'
      ? 'news-negative'
      : 'news-neutral';

  return (
    <div className="news-card">
      <div className={`news-sentiment ${sentimentClass}`}>
        {item.sentiment === 'positive' ? '+' : item.sentiment === 'negative' ? '-' : '='}
      </div>
      <div>
        <div className="news-headline">{item.title}</div>
        <div className="news-meta">
          <span className="news-source">{item.source}</span>
          <span className="news-time">{item.time}</span>
        </div>
        {item.tags.length > 0 && (
          <div className="news-tags">
            {item.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="news-tag">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
