import React, { useEffect, useState } from 'react';
import { 
  ScatterChart, Scatter, ZAxis, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line 
} from 'recharts';
import '../styles/Analytics.css';

function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [sectors, setSectors] = useState([]);
  const [correlationData, setCorrelationData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [metricsRes, sectorRes] = await Promise.all([
        fetch('http://localhost:5000/api/analytics/metrics'),
        fetch('http://localhost:5000/api/analytics/sector')
      ]);
      const metricsData = await metricsRes.json();
      const sectorData = await sectorRes.json();
      setAnalytics(metricsData);
      setSectors(sectorData);

      // Mock correlation data for scatter (holding vs market correlation)
      const corrData = metricsData.topPerformers?.slice(0, 10).map((stock, i) => ({
        holding: stock.symbol,
        correlation: 0.3 + Math.random() * 0.7,
        beta: 0.8 + Math.random() * 1.2,
        size: Math.random() * 100 + 20
      })) || [];
      setCorrelationData(corrData);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  const summary = analytics?.summary || {};
  const topPerformers = analytics?.topPerformers || [];
  const worstPerformers = analytics?.worstPerformers || [];

  return (
    <div className="analytics">
      <h1 className="page-title">Portfolio Analytics</h1>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Portfolio Summary</h3>
          <div className="metric">
            <span>Total Value</span>
            <strong>${parseFloat(summary.totalValue || 0).toLocaleString()}</strong>
          </div>
          <div className="metric">
            <span>Total Return</span>
            <strong className={parseFloat(summary.totalReturn || 0) >= 0 ? 'positive' : 'negative'}>
              {parseFloat(summary.totalReturn || 0).toFixed(2)}%
            </strong>
          </div>
          <div className="metric">
            <span>Holdings</span>
            <strong>{summary.numberOfHoldings}</strong>
          </div>
          <div className="metric">
            <span>Total Trades</span>
            <strong>{summary.totalTrades}</strong>
          </div>
        </div>

        <div className="analytics-card">
          <h3>Top Performers</h3>
          {topPerformers.slice(0, 5).map((stock) => (
            <div key={stock.symbol} className="performer">
              <span className="symbol">{stock.symbol}</span>
              <span className="value positive">{stock.gainLossPercent.toFixed(2)}%</span>
            </div>
          ))}
        </div>

        <div className="analytics-card">
          <h3>Worst Performers</h3>
          {worstPerformers.slice(0, 5).map((stock) => (
            <div key={stock.symbol} className="performer">
              <span className="symbol">{stock.symbol}</span>
              <span className="value negative">{stock.gainLossPercent.toFixed(2)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-container">
          <h2>Sector Heatmap</h2>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="category" dataKey="name" name="Sectors" />
              <YAxis type="number" dataKey="gainLossPercent" name="Performance %" unit="%" />
              <ZAxis type="number" dataKey="value" name="Value" unit="$" />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={sectors} fill="#8884d8" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h2>Sector Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
<LineChart data={sectors}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="gainLossPercent" stroke="#ff7300" name="Return %" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h2>Holding Correlation Matrix</h2>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" dataKey="correlation" name="Market Correlation" />
              <YAxis type="number" dataKey="beta" name="Beta" />
              <ZAxis type="number" dataKey="size" range={[10, 50]} name="Position Size" />
              <Tooltip />
              <Scatter data={correlationData} fill="#82ca9d" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="sector-table">
        <h2>Detailed Sector Breakdown</h2>
        <table>
          <thead>
            <tr>
              <th>Sector</th>
              <th>Value</th>
              <th>Gain/Loss</th>
              <th>Return %</th>
              <th>Holdings</th>
            </tr>
          </thead>
          <tbody>
            {sectors.map((sector) => (
              <tr key={sector.name}>
                <td>{sector.name}</td>
                <td>${parseFloat(sector.value).toLocaleString()}</td>
                <td className={parseFloat(sector.gainLoss) >= 0 ? 'positive' : 'negative'}>
                  ${parseFloat(sector.gainLoss).toFixed(2)}
                </td>
                <td className={parseFloat(sector.gainLossPercent) >= 0 ? 'positive' : 'negative'}>
                  {parseFloat(sector.gainLossPercent).toFixed(2)}%
                </td>
                <td>{sector.holdings}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Analytics;
