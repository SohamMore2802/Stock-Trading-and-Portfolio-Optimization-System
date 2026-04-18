import React, { useState } from 'react';
import { Send } from 'lucide-react';
import '../styles/Trading.css';

function Trading() {
  const [formData, setFormData] = useState({
    symbol: '',
    side: 'BUY',
    quantity: '',
    price: '',
    orderType: 'MARKET'
  });
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handlePlaceTrade = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/trades/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: formData.symbol.toUpperCase(),
          side: formData.side,
          quantity: parseInt(formData.quantity),
          price: parseFloat(formData.price),
          orderType: formData.orderType
        })
      });

      await res.json();
      if (res.ok) {
        setMessage(`Trade executed: ${formData.side} ${formData.quantity} ${formData.symbol} @ $${formData.price}`);
        setFormData({ symbol: '', side: 'BUY', quantity: '', price: '', orderType: 'MARKET' });
        fetchOrders();
      }
    } catch (error) {
      setMessage('Error placing trade');
      console.error('Error:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/trades/orders');
      const data = await res.json();
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  React.useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="trading">
      <h1 className="page-title">Trading</h1>

      <div className="trading-container">
        <div className="trading-form-container">
          <h2>Place Order</h2>
          <form onSubmit={handlePlaceTrade} className="trading-form">
            <div className="form-group">
              <label>Symbol *</label>
              <input
                type="text"
                name="symbol"
                value={formData.symbol}
                onChange={handleChange}
                placeholder="AAPL"
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Side *</label>
                <select name="side" value={formData.side} onChange={handleChange}>
                  <option value="BUY">BUY</option>
                  <option value="SELL">SELL</option>
                </select>
              </div>

              <div className="form-group">
                <label>Order Type *</label>
                <select name="orderType" value={formData.orderType} onChange={handleChange}>
                  <option value="MARKET">MARKET</option>
                  <option value="LIMIT">LIMIT</option>
                  <option value="STOP">STOP</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  placeholder="100"
                  required
                />
              </div>

              <div className="form-group">
                <label>Price *</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="150.00"
                  required
                />
              </div>
            </div>

            {message && <div className="message">{message}</div>}

            <button type="submit" className="btn btn-primary btn-block">
              <Send size={20} />
              Place Order
            </button>
          </form>
        </div>

        <div className="orders-container">
          <h2>Recent Orders</h2>
          <div className="orders-list">
            {orders.slice(0, 10).map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <span className="symbol">{order.symbol}</span>
                  <span className={`status ${order.status.toLowerCase()}`}>{order.status}</span>
                </div>
                <div className="order-details">
                  <span>{order.side}</span>
                  <span>{order.quantity} @ ${order.price.toFixed(2)}</span>
                </div>
                <div className="order-type">{order.orderType}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Trading;

