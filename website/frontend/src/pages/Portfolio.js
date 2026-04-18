import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus, Trash2, X, TrendingUp, TrendingDown, DollarSign,
  BarChart2, Briefcase, RefreshCw, ChevronUp, ChevronDown,
  AlertCircle, CheckCircle2, PieChart
} from 'lucide-react';
import '../styles/Portfolio.css';

const SECTORS = [
  'Technology', 'Healthcare', 'Financials', 'Consumer Discretionary',
  'Energy', 'Consumer Staples', 'Communication Services', 'Industrials',
  'Materials', 'Utilities', 'Real Estate', 'Crypto', 'ETFs', 'Other'
];

const BLANK_FORM = { symbol: '', quantity: '', price: '', sector: 'Technology' };

function StatCard({ icon, label, value, sub, accent, trend }) {
  return (
    <div className="pf-stat" style={{ '--accent': accent }}>
      <div className="pf-stat-icon">{icon}</div>
      <div className="pf-stat-body">
        <span className="pf-stat-label">{label}</span>
        <strong className="pf-stat-value" style={{ color: accent }}>{value}</strong>
        {sub && <span className="pf-stat-sub">{sub}</span>}
      </div>
      {trend !== undefined && (
        <div className={`pf-stat-trend ${trend >= 0 ? 'up' : 'down'}`}>
          {trend >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        </div>
      )}
    </div>
  );
}

function AddModal({ onClose, onSuccess }) {
  const [form, setForm] = useState(BLANK_FORM);
  const [status, setStatus] = useState(null); // null | 'loading' | 'ok' | 'err'

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const res = await fetch('http://localhost:5000/api/portfolio/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: form.symbol.toUpperCase().trim(),
          quantity: parseInt(form.quantity),
          price: parseFloat(form.price),
          sector: form.sector,
        }),
      });
      if (res.ok) {
        setStatus('ok');
        setTimeout(() => { onSuccess(); onClose(); }, 800);
      } else setStatus('err');
    } catch { setStatus('err'); }
  };

  return (
    <div className="pf-modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pf-modal">
        <div className="pf-modal-header">
          <div className="pf-modal-title">
            <Plus size={18} />
            <h2>Add Position</h2>
          </div>
          <button className="pf-modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <form className="pf-modal-form" onSubmit={handleSubmit}>
          <div className="pf-field">
            <label>Symbol *</label>
            <input
              type="text"
              placeholder="AAPL"
              value={form.symbol}
              onChange={e => set('symbol', e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="pf-field-row">
            <div className="pf-field">
              <label>Quantity *</label>
              <input
                type="number"
                placeholder="100"
                min="1"
                value={form.quantity}
                onChange={e => set('quantity', e.target.value)}
                required
              />
            </div>
            <div className="pf-field">
              <label>Avg. Buy Price ($) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="150.00"
                min="0.01"
                value={form.price}
                onChange={e => set('price', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="pf-field">
            <label>Sector</label>
            <select value={form.sector} onChange={e => set('sector', e.target.value)}>
              {SECTORS.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>

          {form.symbol && form.quantity && form.price && (
            <div className="pf-preview">
              <span>Position Value</span>
              <strong>${(parseFloat(form.price || 0) * parseInt(form.quantity || 0)).toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
            </div>
          )}

          {status === 'err' && (
            <div className="pf-form-msg err">
              <AlertCircle size={14} /> Failed to add position. Check the server is running.
            </div>
          )}
          {status === 'ok' && (
            <div className="pf-form-msg ok">
              <CheckCircle2 size={14} /> Position added successfully!
            </div>
          )}

          <div className="pf-modal-actions">
            <button type="button" className="pf-btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="pf-btn-primary" disabled={status === 'loading' || status === 'ok'}>
              {status === 'loading' ? 'Adding…' : <><Plus size={15} /> Add Position</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [showAdd, setShowAdd]     = useState(false);
  const [sortBy, setSortBy]       = useState('symbol');
  const [sortDir, setSortDir]     = useState('asc');
  const [removing, setRemoving]   = useState(null);
  const [toast, setToast]         = useState(null);

  const fetchPortfolio = useCallback(async () => {
    try {
      const res  = await fetch('http://localhost:5000/api/portfolio');
      const data = await res.json();
      setPortfolio(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchPortfolio(); }, [fetchPortfolio]);

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRemove = async (symbol) => {
    const holding = holdings.find(h => h.symbol === symbol);
    const quantity = holding?.quantity || 1;
    setRemoving(symbol);
    try {
      const res = await fetch('http://localhost:5000/api/portfolio/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, quantity }),
      });
      if (res.ok) { fetchPortfolio(); showToast(`${symbol} removed from portfolio.`); }
      else showToast(`Failed to remove ${symbol}.`, false);
    } catch { showToast('Server error.', false); }
    setRemoving(null);
  };

  const handleSort = (col) => {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  };

  const summary  = portfolio?.summary  || {};
  const holdings = portfolio?.holdings || [];

  const sorted = [...holdings].sort((a, b) => {
    let av = a[sortBy], bv = b[sortBy];
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    return sortDir === 'asc' ? (av < bv ? -1 : av > bv ? 1 : 0)
                             : (av > bv ? -1 : av < bv ? 1 : 0);
  });

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <span className="sort-icon neutral">⇅</span>;
    return sortDir === 'asc'
      ? <ChevronUp size={12} className="sort-icon" />
      : <ChevronDown size={12} className="sort-icon" />;
  };

  /* Weight bar max */
  const totalVal = holdings.reduce((s, h) => s + h.totalValue, 0) || 1;

  const totalGainLoss = parseFloat(summary.totalGainLoss || 0);
  const totalPct      = parseFloat(summary.totalGainLossPercent || 0);
  const totalValue    = parseFloat(summary.totalValue || 0);

  if (loading) return (
    <div className="loading">
      <div className="pf-spinner" />
      <span>Loading portfolio…</span>
    </div>
  );

  return (
    <div className="portfolio">
      {/* Toast */}
      {toast && (
        <div className={`pf-toast ${toast.ok ? 'toast-ok' : 'toast-err'}`}>
          {toast.ok ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="pf-header">
        <div>
          <h1 className="page-title">Portfolio</h1>
          <p className="pf-subtitle">{holdings.length} position{holdings.length !== 1 ? 's' : ''} · Last updated just now</p>
        </div>
        <div className="pf-header-actions">
          <button className="pf-btn-ghost pf-refresh" onClick={fetchPortfolio}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button className="pf-btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Position
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="pf-stats">
        <StatCard
          icon={<DollarSign size={20} />}
          label="Total Value"
          value={`$${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          sub={`${holdings.length} holdings`}
          accent="#00d4ff"
        />
        <StatCard
          icon={totalGainLoss >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
          label="Total Gain / Loss"
          value={`${totalGainLoss >= 0 ? '+' : ''}$${Math.abs(totalGainLoss).toFixed(2)}`}
          sub={`${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}% overall`}
          accent={totalGainLoss >= 0 ? '#00d084' : '#ff4757'}
          trend={totalGainLoss}
        />
        <StatCard
          icon={<BarChart2 size={20} />}
          label="Return %"
          value={`${totalPct >= 0 ? '+' : ''}${totalPct.toFixed(2)}%`}
          sub="Since inception"
          accent={totalPct >= 0 ? '#00d084' : '#ff4757'}
        />
        <StatCard
          icon={<Briefcase size={20} />}
          label="Holdings"
          value={summary.numberOfHoldings ?? holdings.length}
          sub="Active positions"
          accent="#a29bfe"
        />
        <StatCard
          icon={<PieChart size={20} />}
          label="Largest Position"
          value={holdings.length ? holdings.reduce((a, b) => a.totalValue > b.totalValue ? a : b).symbol : '—'}
          sub={holdings.length
            ? `${((holdings.reduce((a, b) => a.totalValue > b.totalValue ? a : b).totalValue / totalVal) * 100).toFixed(1)}% of portfolio`
            : 'No holdings'}
          accent="#ffa502"
        />
      </div>

      {/* Holdings Table */}
      <div className="pf-table-card">
        <div className="pf-table-header">
          <h2>Holdings</h2>
          <span className="pf-count">{holdings.length} position{holdings.length !== 1 ? 's' : ''}</span>
        </div>

        {holdings.length === 0 ? (
          <div className="pf-empty">
            <Briefcase size={48} strokeWidth={1} />
            <p>Your portfolio is empty.</p>
            <button className="pf-btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={15} /> Add your first position
            </button>
          </div>
        ) : (
          <div className="pf-table-scroll">
            <table className="pf-table">
              <thead>
                <tr>
                  <th className="sortable" onClick={() => handleSort('symbol')}>Symbol <SortIcon col="symbol" /></th>
                  <th className="sortable text-right" onClick={() => handleSort('quantity')}>Qty <SortIcon col="quantity" /></th>
                  <th className="text-right">Avg Cost</th>
                  <th className="text-right">Curr Price</th>
                  <th className="sortable text-right" onClick={() => handleSort('totalValue')}>Value <SortIcon col="totalValue" /></th>
                  <th className="sortable text-right" onClick={() => handleSort('gainLossPercent')}>P&L <SortIcon col="gainLossPercent" /></th>
                  <th>Weight</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map(h => {
                  const pnl      = h.gainLoss ?? 0;
                  const pnlPct   = h.gainLossPercent ?? 0;
                  const weight   = (h.totalValue / totalVal) * 100;
                  const isPos    = pnlPct >= 0;
                  return (
                    <tr key={h.symbol} className={`pf-row ${removing === h.symbol ? 'removing' : ''}`}>
                      <td>
                        <div className="pf-sym-cell">
                          <div className={`pf-sym-dot ${isPos ? 'dot-up' : 'dot-down'}`} />
                          <div>
                            <div className="pf-sym">{h.symbol}</div>
                            {h.sector && <div className="pf-sec">{h.sector}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="text-right mono">{h.quantity.toLocaleString()}</td>
                      <td className="text-right mono text-muted">${h.averageCost.toFixed(2)}</td>
                      <td className="text-right mono">${h.currentPrice.toFixed(2)}</td>
                      <td className="text-right mono bold">${h.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                      <td className={`text-right pnl-cell ${isPos ? 'positive' : 'negative'}`}>
                        <div className="pnl-val">{isPos ? '+' : ''}${Math.abs(pnl).toFixed(2)}</div>
                        <div className={`pnl-pct ${isPos ? 'positive' : 'negative'}`}>
                          {isPos ? '+' : ''}{pnlPct.toFixed(2)}%
                        </div>
                      </td>
                      <td className="weight-cell">
                        <div className="weight-bar-wrap">
                          <div className="weight-bar-track">
                            <div
                              className="weight-bar-fill"
                              style={{ width: `${weight}%`, background: isPos ? '#00d084' : '#ff4757' }}
                            />
                          </div>
                          <span className="weight-label">{weight.toFixed(1)}%</span>
                        </div>
                      </td>
                      <td>
                        <button
                          className="pf-remove-btn"
                          onClick={() => handleRemove(h.symbol)}
                          disabled={removing === h.symbol}
                          title={`Remove ${h.symbol}`}
                        >
                          {removing === h.symbol ? '…' : <Trash2 size={14} />}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Footer row */}
              <tfoot>
                <tr className="pf-total-row">
                  <td colSpan={4}><strong>Total</strong></td>
                  <td className="text-right mono bold">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                  <td className={`text-right pnl-cell ${totalGainLoss >= 0 ? 'positive' : 'negative'}`}>
                    <div className="pnl-val">{totalGainLoss >= 0 ? '+' : ''}${Math.abs(totalGainLoss).toFixed(2)}</div>
                    <div className={`pnl-pct ${totalGainLoss >= 0 ? 'positive' : 'negative'}`}>
                      {totalPct >= 0 ? '+' : ''}{totalPct.toFixed(2)}%
                    </div>
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && <AddModal onClose={() => setShowAdd(false)} onSuccess={fetchPortfolio} />}
    </div>
  );
}
