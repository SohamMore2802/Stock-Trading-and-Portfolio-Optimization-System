// StockCard component for Market.js (extracted to fix exports)
const StockCard = ({ stock, onWatchlist, isWatched }) => {
  return (
    <div className={`stock-card ${stock.change >= 0 ? 'card-up' : 'card-down'}`}>
      <div className="stock-card-top">
        <div>
          <div className="stock-card-sym">{stock.symbol}</div>
          <div className="stock-card-name">{stock.name}</div>
        </div>
        <button className={`watch-btn lg ${isWatched ? 'watched' : ''}`} onClick={() => onWatchlist(stock.symbol)}>
          <Star size={16} fill={isWatched ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="stock-card-price">${stock.price.toFixed(2)}</div>
      <div className="stock-card-mid">
        <span className={`change-badge ${stock.change >= 0 ? 'positive' : 'negative'}`}>
          {stock.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)}%
        </span>
        <Sparkline data={stock.sparkline} positive={stock.change >= 0} />
      </div>
      <div className="stock-card-meta">
        <div><span>Vol</span><strong>{stock.volume}</strong></div>
        <div><span>MCap</span><strong>{stock.marketCap}</strong></div>
        <div><span>P/E</span><strong>{stock.pe}</strong></div>
      </div>
      <div className="stock-card-range">
        <span>52W: ${stock.low52} — ${stock.high52}</span>
      </div>
      <div className="stock-card-actions">
        <button className="btn btn-primary btn-sm">Buy</button>
        <button className="btn btn-danger btn-sm">Sell</button>
      </div>
    </div>
  );
};

export default StockCard;
