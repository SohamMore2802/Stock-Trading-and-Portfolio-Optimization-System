import React from 'react';
import '../styles/HoldingRow.css';

function HoldingRow({ holding }) {
  const gainLossClass = holding.gainLossPercent >= 0 ? 'positive' : 'negative';

  return (
    <tr className="holding-row">
      <td className="symbol">{holding.symbol}</td>
      <td className="quantity">{holding.quantity}</td>
      <td className="average-cost">${holding.averageCost.toFixed(2)}</td>
      <td className="current-price">${holding.currentPrice.toFixed(2)}</td>
      <td className="total-value">${holding.totalValue.toFixed(2)}</td>
      <td className={`gain-loss ${gainLossClass}`}>
        ${holding.gainLoss.toFixed(2)} ({holding.gainLossPercent.toFixed(2)}%)
      </td>
    </tr>
  );
}

export default HoldingRow;
