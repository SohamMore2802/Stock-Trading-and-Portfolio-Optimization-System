import React from 'react';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import '../styles/Cards.css';

function StatCard({ title, value, change, icon: Icon, positive }) {
  return (
    <div className="stat-card">
      <div className="stat-header">
        <h3>{title}</h3>
        <Icon size={24} className="stat-icon" />
      </div>
      <div className="stat-value">{value}</div>
      <div className={`stat-change ${positive ? 'positive' : 'negative'}`}>
        {positive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
        <span>{Math.abs(change)}%</span>
      </div>
    </div>
  );
}

export default StatCard;
