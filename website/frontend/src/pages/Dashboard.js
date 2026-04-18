import React, { useEffect, useState, useCallback } from 'react';
import { 
  LineChart, Line, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  XAxis, YAxis, Tooltip, Legend
} from 'recharts';
import StatCard from '../components/StatCard';
import { TrendingUp, TrendingDown, Target, RefreshCw, AlertTriangle } from 'lucide-react';
import '../styles/Dashboard.css';

function Dashboard() {
  const [metrics, setMetrics] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [riskData, setRiskData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [metricsRes, chartRes] = await Promise.all([
        fetch('http://localhost:5000/api/analytics/metrics'),
        fetch('http://localhost:5000/api/analytics/chart')
      ]);
      const metricsData = await metricsRes.json();
      const chartData = await chartRes.json();
      setMetrics(metricsData);
      setChartData(chartData);

      // Mock risk/volatility data from portfolio (beta, volatility per sector)
      const sectors = ['Tech', 'Finance', 'Health', 'Energy', 'Consumer'];
      const riskData = sectors.map(sector => ({
        sector,
        volatility: 20 + Math.random() * 30,
        beta: 0.8 + Math.random() * 1.2,
        sharpe: 0.5 + Math.random() * 1.5
      }));
      setRiskData(riskData);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
    if (autoRefresh) {
      const interval = setInterval(fetchDashboardData, 30000); // 30s poll
      return () => clearInterval(interval);
    }
  }, [fetchDashboardData, autoRefresh]);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  const summary = metrics?.summary || {};
  const allocation = metrics?.allocation || {};

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const allocationData = Object.entries(allocation).map(([symbol, data]) => ({
    name: symbol,
    value: parseFloat(data.percentage)
  }));

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1 className="page-title">Dashboard</h1>
        <div className="dashboard-controls">
          <button 
            className="refresh-btn" 
            onClick={fetchDashboardData}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            Refresh
          </button>
          <button 
            className={`auto-btn ${autoRefresh ? 'active' : ''}`}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? <AlertTriangle size={16} /> : <RefreshCw size={16} />}
            Auto ({autoRefresh ? 'ON' : 'OFF'})
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        <StatCard
          title="Portfolio Value"
          value={`$${parseFloat(summary.totalValue || 0).toLocaleString()}`}
          change={parseFloat(summary.totalReturn || 0)}
          icon={TrendingUp}
          positive={parseFloat(summary.totalReturn || 0) >= 0}
        />
        <StatCard
          title="Total Gain/Loss"
          value={`$${parseFloat(summary.totalGainLoss || 0).toFixed(2)}`}
          change={Math.abs(parseFloat(summary.totalReturn || 0))}
          icon={TrendingDown}
          positive={parseFloat(summary.totalGainLoss || 0) >= 0}
        />
        <StatCard
          title="Holdings"
          value={summary.numberOfHoldings || 0}
          change={0}
          icon={Target}
          positive={true}
        />
        <StatCard
          title="Total Trades"
          value={summary.totalTrades || 0}
          change={0}
          icon={TrendingUp}
          positive={true}
        />
      </div>

      <div className="dashboard-charts">
        <div className="chart-container">
          <h2>Portfolio Performance (30 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
<LineChart data={chartData}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#8884d8" name="Value ($)" dot={false} />
              <Line type="monotone" dataKey="return" stroke="#82ca9d" name="Daily Return %" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h2>Portfolio Allocation</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={allocationData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}\n${value.toFixed(1)}%`}
                outerRadius={80}
                dataKey="value"
              >
                {allocationData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container">
          <h2>Risk & Volatility Radar</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={riskData}>
              <PolarGrid strokeDasharray="3 3" />
              <PolarAngleAxis dataKey="sector" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar name="Volatility" dataKey="volatility" stroke="#ff7300" fill="#ff7300" fillOpacity={0.3} />
              <Radar name="Beta" dataKey="beta" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
              <Radar name="Sharpe" dataKey="sharpe" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
              <Tooltip />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="dashboard-footer">
        <div className="info-box">
          <h3>Total Cost Basis</h3>
          <p>${parseFloat(summary.totalCost || 0).toLocaleString()}</p>
        </div>
        <div className="info-box">
          <h3>Return Rate</h3>
          <p className={parseFloat(summary.totalReturn || 0) >= 0 ? 'positive' : 'negative'}>
            {parseFloat(summary.totalReturn || 0).toFixed(2)}%
          </p>
        </div>
        <div className="info-box">
          <h3>Number of Holdings</h3>
          <p>{summary.numberOfHoldings || 0}</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
