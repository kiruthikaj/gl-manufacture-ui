import React, { useState } from 'react';
import './Dashboard.css';

const materials = [
  { id: 'RM-01', name: 'Fresh Milk',       supplier: 'Green Valley Farms',  qty: 500, unit: 'L',  min: 200, cost: '₹1.20/L'  },
  { id: 'RM-02', name: 'Heavy Cream',      supplier: 'Dairy Direct Co.',    qty: 120, unit: 'L',  min: 100, cost: '₹3.50/L'  },
  { id: 'RM-03', name: 'Cane Sugar',       supplier: 'Sweet Supply Ltd.',   qty: 80,  unit: 'kg', min: 100, cost: '₹0.90/kg' },
  { id: 'RM-04', name: 'Cocoa Powder',     supplier: 'Choco World Inc.',    qty: 45,  unit: 'kg', min: 30,  cost: '₹4.20/kg' },
  { id: 'RM-05', name: 'Vanilla Extract',  supplier: 'Flavor Masters',      qty: 8,   unit: 'L',  min: 5,   cost: '₹22.00/L' },
  { id: 'RM-06', name: 'Strawberry Puree', supplier: 'Fresh Fruit Co.',     qty: 60,  unit: 'kg', min: 40,  cost: '₹5.50/kg' },
  { id: 'RM-07', name: 'Mango Puree',      supplier: 'Fresh Fruit Co.',     qty: 25,  unit: 'kg', min: 40,  cost: '₹4.80/kg' },
  { id: 'RM-08', name: 'Stabilizer Mix',   supplier: 'Food Tech Solutions', qty: 15,  unit: 'kg', min: 10,  cost: '₹12.00/kg'},
  { id: 'RM-09', name: 'Food Color Set',   supplier: 'ColorPro Ingredients',qty: 3,   unit: 'kg', min: 2,   cost: '₹18.00/kg'},
];

const getStatus = (m) => {
  if (m.qty === 0)       return 'Out of Stock';
  if (m.qty < m.min)     return 'Low Stock';
  return 'Sufficient';
};

const SORT_ORDER = { 'Out of Stock': 0, 'Low Stock': 1, 'Sufficient': 2 };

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
  if (status === 'Sufficient')   return 'badge-in-stock';
  if (status === 'Low Stock')    return 'badge-low';
  return 'badge-out';
};

const fillPct = (m) => Math.min(100, Math.round((m.qty / (m.min * 2.5)) * 100));

function DashRawMaterialsView() {
  const [filter, setFilter] = useState('All');

  const filters = ['All', 'Out of Stock', 'Low Stock', 'Sufficient'];

  const lowCount = materials.filter((m) => getStatus(m) === 'Low Stock').length;
  const outCount = materials.filter((m) => getStatus(m) === 'Out of Stock').length;
  const suppCount = new Set(materials.map((m) => m.supplier)).size;

  const displayed = materials
    .filter((m) => filter === 'All' || getStatus(m) === filter)
    .sort((a, b) => SORT_ORDER[getStatus(a)] - SORT_ORDER[getStatus(b)]);

  return (
    <div className="dash-section">
      {/* Summary */}
      <div className="dash-summary">
        {[
          { label: 'Total Materials', value: materials.length, color: '#1a1a2e' },
          { label: 'Low Stock',       value: lowCount,         color: '#fbbf24' },
          { label: 'Out of Stock',    value: outCount,         color: '#f87171' },
          { label: 'Suppliers',       value: suppCount,        color: '#a78bfa' },
        ].map((s) => (
          <div className="dash-stat" key={s.label}>
            <span className="dash-stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="dash-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Cards */}
      <div className="dash-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
          <h3 className="dash-card-title" style={{ margin: 0, flex: 1 }}>Raw Materials Overview</h3>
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
          {displayed.map((m) => {
            const status  = getStatus(m);
            const pct     = fillPct(m);
            const isUrgent = status !== 'Sufficient';
            return (
              <div key={m.id} className={`item-card${isUrgent ? ' urgent' : ''}`}>
                <div className={`item-card-bar ${getBarColor(status)}`} />
                <div className="item-card-body">
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 6 }}>
                    <span className="item-card-name">🥛 {m.name}</span>
                  </div>

                  <div className="item-card-qty">
                    {m.qty} <span>{m.unit} / min {m.min} {m.unit}</span>
                  </div>

                  <div className="fill-bar">
                    <div className="fill-bar-inner" style={{ width: `${pct}%`, background: getFillColor(status) }} />
                  </div>

                  <div className="item-card-footer">
                    <span className={`badge ${getBadgeClass(status)}`}>{status}</span>
                    <span style={{ fontSize: '0.75rem', color: '#bbb' }}>{pct}%</span>
                  </div>

                  <div className="item-card-sub" style={{ marginTop: 2 }}>
                    📦 {m.supplier}
                  </div>
                  <div className="item-card-sub">
                    Cost: {m.cost} &nbsp;·&nbsp; {m.id}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {(lowCount > 0 || outCount > 0) && (
        <div style={{ background: '#fff5f5', border: '1.5px solid #fca5a5', borderRadius: 12, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '1.4rem' }}>⚠️</span>
          <div>
            <p style={{ margin: 0, fontWeight: 600, color: '#7f1d1d', fontSize: '0.9rem' }}>
              {outCount > 0 && `${outCount} material${outCount > 1 ? 's' : ''} out of stock`}
              {outCount > 0 && lowCount > 0 && ' · '}
              {lowCount > 0 && `${lowCount} material${lowCount > 1 ? 's' : ''} running low`}
            </p>
            <p style={{ margin: '2px 0 0', color: '#b91c1c', fontSize: '0.8rem' }}>Contact suppliers to avoid halting ice cream production.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashRawMaterialsView;
