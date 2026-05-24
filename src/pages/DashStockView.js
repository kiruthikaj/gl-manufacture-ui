import React, { useState } from 'react';
import './Dashboard.css';

const stockData = [
  { id: 'SKU-001', name: 'Vanilla Dream',    category: 'Cup',    qty: 420, min: 100, unit: 'pcs', price: '₹3.00', status: 'In Stock'    },
  { id: 'SKU-002', name: 'Choco Bliss',      category: 'Cup',    qty: 315, min: 100, unit: 'pcs', price: '₹3.00', status: 'In Stock'    },
  { id: 'SKU-003', name: 'Strawberry Swirl', category: 'Cone',   qty: 88,  min: 100, unit: 'pcs', price: '₹3.00', status: 'Low Stock'   },
  { id: 'SKU-004', name: 'Mango Tango',      category: 'Cone',   qty: 55,  min: 100, unit: 'pcs', price: '₹3.00', status: 'Low Stock'   },
  { id: 'SKU-005', name: 'Mint Chip',        category: 'Tub',    qty: 200, min: 50,  unit: 'pcs', price: '₹8.00', status: 'In Stock'    },
  { id: 'SKU-006', name: 'Lemon Zest',       category: 'Tub',    qty: 0,   min: 50,  unit: 'pcs', price: '₹8.00', status: 'Out of Stock'},
  { id: 'SKU-007', name: 'Caramel Crunch',   category: 'Bar',    qty: 640, min: 200, unit: 'pcs', price: '₹2.50', status: 'In Stock'    },
  { id: 'SKU-008', name: 'Waffle Cones',     category: 'Supply', qty: 30,  min: 200, unit: 'pcs', price: '₹0.30', status: 'Low Stock'   },
];

const SORT_ORDER = { 'Out of Stock': 0, 'Low Stock': 1, 'In Stock': 2 };

const getBarColor = (status) => {
  if (status === 'Out of Stock') return 'red';
  if (status === 'Low Stock')    return 'amber';
  return 'green';
};

const getFillColor = (status) => {
  if (status === 'Out of Stock') return '#f87171';
  if (status === 'Low Stock')    return '#fbbf24';
  return '#34d399';
};

const getBadgeClass = (status) => {
  if (status === 'In Stock')    return 'badge-in-stock';
  if (status === 'Low Stock')   return 'badge-low';
  return 'badge-out';
};

const stockPct = (item) => Math.min(100, Math.round((item.qty / (item.min * 3)) * 100));

function DashStockView() {
  const [filter, setFilter] = useState('All');

  const filters = ['All', 'Out of Stock', 'Low Stock', 'In Stock'];

  const displayed = stockData
    .filter((s) => filter === 'All' || s.status === filter)
    .sort((a, b) => SORT_ORDER[a.status] - SORT_ORDER[b.status]);

  const inStock  = stockData.filter((s) => s.status === 'In Stock').length;
  const lowStock = stockData.filter((s) => s.status === 'Low Stock').length;
  const outStock = stockData.filter((s) => s.status === 'Out of Stock').length;

  return (
    <div className="dash-section">
      {/* Summary */}
      <div className="dash-summary">
        {[
          { label: 'Total SKUs',    value: stockData.length, color: '#1a1a2e' },
          { label: 'In Stock',      value: inStock,          color: '#34d399' },
          { label: 'Low Stock',     value: lowStock,         color: '#fbbf24' },
          { label: 'Out of Stock',  value: outStock,         color: '#f87171' },
        ].map((s) => (
          <div className="dash-stat" key={s.label}>
            <span className="dash-stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="dash-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filter + Cards */}
      <div className="dash-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
          <h3 className="dash-card-title" style={{ margin: 0, flex: 1 }}>Inventory Overview</h3>
          <div style={{ display: 'flex', gap: 4, background: '#f0f0f0', borderRadius: 8, padding: 3 }}>
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: '5px 12px', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
                  background: filter === f ? 'white' : 'transparent',
                  color: filter === f ? '#1a1a2e' : '#888',
                  boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="item-card-grid">
          {displayed.map((item) => {
            const pct = stockPct(item);
            const isUrgent = item.status !== 'In Stock';
            return (
              <div key={item.id} className={`item-card${isUrgent ? ' urgent' : ''}`}>
                <div className={`item-card-bar ${getBarColor(item.status)}`} />
                <div className="item-card-body">
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                    <span className="item-card-name">🍦 {item.name}</span>
                    <span className="badge badge-cat">{item.category}</span>
                  </div>

                  <div className="item-card-qty">
                    {item.qty} <span>/ {item.min} {item.unit} min</span>
                  </div>

                  <div className="fill-bar">
                    <div className="fill-bar-inner" style={{ width: `${pct}%`, background: getFillColor(item.status) }} />
                  </div>

                  <div className="item-card-footer">
                    <span className={`badge ${getBadgeClass(item.status)}`}>{item.status}</span>
                    <span style={{ fontSize: '0.75rem', color: '#bbb' }}>{pct}% full</span>
                  </div>

                  <div className="item-card-sub">Unit price: {item.price} &nbsp;·&nbsp; {item.id}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(lowStock > 0 || outStock > 0) && (
        <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: 12, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '1.4rem' }}>📦</span>
          <div>
            <p style={{ margin: 0, fontWeight: 600, color: '#78350f', fontSize: '0.9rem' }}>
              {outStock} item{outStock !== 1 ? 's' : ''} out of stock · {lowStock} item{lowStock !== 1 ? 's' : ''} running low
            </p>
            <p style={{ margin: '2px 0 0', color: '#92400e', fontSize: '0.8rem' }}>Reorder soon to avoid production delays.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashStockView;
