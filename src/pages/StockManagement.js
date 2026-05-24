import React, { useState } from 'react';
import './PageCommon.css';

const stockData = [
  { id: 'SKU-001', name: 'Vanilla Dream',    category: 'Cup',   qty: 420,  min: 100, unit: 'pcs',   price: '₹3.00',  status: 'In Stock'   },
  { id: 'SKU-002', name: 'Choco Bliss',      category: 'Cup',   qty: 315,  min: 100, unit: 'pcs',   price: '₹3.00',  status: 'In Stock'   },
  { id: 'SKU-003', name: 'Strawberry Swirl', category: 'Cone',  qty: 88,   min: 100, unit: 'pcs',   price: '₹3.00',  status: 'Low Stock'  },
  { id: 'SKU-004', name: 'Mango Tango',      category: 'Cone',  qty: 55,   min: 100, unit: 'pcs',   price: '₹3.00',  status: 'Low Stock'  },
  { id: 'SKU-005', name: 'Mint Chip',        category: 'Tub',   qty: 200,  min: 50,  unit: 'pcs',   price: '₹8.00',  status: 'In Stock'   },
  { id: 'SKU-006', name: 'Lemon Zest',       category: 'Tub',   qty: 0,    min: 50,  unit: 'pcs',   price: '₹8.00',  status: 'Out of Stock'},
  { id: 'SKU-007', name: 'Caramel Crunch',   category: 'Bar',   qty: 640,  min: 200, unit: 'pcs',   price: '₹2.50',  status: 'In Stock'   },
  { id: 'SKU-008', name: 'Waffle Cones',     category: 'Supply',qty: 30,   min: 200, unit: 'pcs',   price: '₹0.30',  status: 'Low Stock'  },
];

function StockManagement() {
  const [filter, setFilter] = useState('All');

  const filters = ['All', 'In Stock', 'Low Stock', 'Out of Stock'];
  const filtered = filter === 'All' ? stockData : stockData.filter((s) => s.status === filter);

  const getStatusStyle = (status) => {
    if (status === 'In Stock')    return 'badge-completed';
    if (status === 'Low Stock')   return 'badge-pending';
    if (status === 'Out of Stock') return 'badge-cancelled';
    return '';
  };

  const stockPct = (item) => Math.min(100, Math.round((item.qty / (item.min * 3)) * 100));

  return (
    <div className="page">
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{stockData.length}</span>
          <span className="summary-label">Total SKUs</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#34d399' }}>
            {stockData.filter((s) => s.status === 'In Stock').length}
          </span>
          <span className="summary-label">In Stock</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#fbbf24' }}>
            {stockData.filter((s) => s.status === 'Low Stock').length}
          </span>
          <span className="summary-label">Low Stock</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#f87171' }}>
            {stockData.filter((s) => s.status === 'Out of Stock').length}
          </span>
          <span className="summary-label">Out of Stock</span>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Inventory</h3>
          <div className="filter-tabs">
            {filters.map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <button className="btn-primary">+ Add Item</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Category</th>
              <th>Quantity</th>
              <th>Min. Level</th>
              <th>Stock Level</th>
              <th>Unit Price</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => (
              <tr key={item.id}>
                <td className="mono">{item.id}</td>
                <td>🍦 {item.name}</td>
                <td>{item.category}</td>
                <td><strong>{item.qty}</strong> {item.unit}</td>
                <td>{item.min} {item.unit}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="mini-bar-bg" style={{ flex: 1 }}>
                      <div
                        className="mini-bar-fill"
                        style={{
                          width: `${stockPct(item)}%`,
                          background: item.status === 'Out of Stock'
                            ? '#f87171'
                            : item.status === 'Low Stock'
                            ? '#fbbf24'
                            : 'linear-gradient(90deg, #34d399, #059669)',
                        }}
                      ></div>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#aaa', flexShrink: 0 }}>
                      {stockPct(item)}%
                    </span>
                  </div>
                </td>
                <td>{item.price}</td>
                <td>
                  <span className={`badge ${getStatusStyle(item.status)}`}>{item.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StockManagement;
