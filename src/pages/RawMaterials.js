import React, { useState } from 'react';
import './PageCommon.css';

const materials = [
  { id: 'RM-01', name: 'Fresh Milk',        supplier: 'Green Valley Farms',   qty: 500,  unit: 'L',   min: 200, cost: '₹1.20/L',  lastOrder: 'Feb 18' },
  { id: 'RM-02', name: 'Heavy Cream',       supplier: 'Dairy Direct Co.',     qty: 120,  unit: 'L',   min: 100, cost: '₹3.50/L',  lastOrder: 'Feb 17' },
  { id: 'RM-03', name: 'Cane Sugar',        supplier: 'Sweet Supply Ltd.',    qty: 80,   unit: 'kg',  min: 100, cost: '₹0.90/kg', lastOrder: 'Feb 15' },
  { id: 'RM-04', name: 'Cocoa Powder',      supplier: 'Choco World Inc.',     qty: 45,   unit: 'kg',  min: 30,  cost: '₹4.20/kg', lastOrder: 'Feb 16' },
  { id: 'RM-05', name: 'Vanilla Extract',   supplier: 'Flavor Masters',       qty: 8,    unit: 'L',   min: 5,   cost: '₹22.00/L', lastOrder: 'Feb 10' },
  { id: 'RM-06', name: 'Strawberry Puree',  supplier: 'Fresh Fruit Co.',      qty: 60,   unit: 'kg',  min: 40,  cost: '₹5.50/kg', lastOrder: 'Feb 18' },
  { id: 'RM-07', name: 'Mango Puree',       supplier: 'Fresh Fruit Co.',      qty: 25,   unit: 'kg',  min: 40,  cost: '₹4.80/kg', lastOrder: 'Feb 14' },
  { id: 'RM-08', name: 'Stabilizer Mix',    supplier: 'Food Tech Solutions',  qty: 15,   unit: 'kg',  min: 10,  cost: '₹12.00/kg',lastOrder: 'Feb 12' },
  { id: 'RM-09', name: 'Food Color Set',    supplier: 'ColorPro Ingredients', qty: 3,    unit: 'kg',  min: 2,   cost: '₹18.00/kg',lastOrder: 'Feb 08' },
];

function RawMaterials() {
  const [search, setSearch] = useState('');

  const filtered = materials.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.supplier.toLowerCase().includes(search.toLowerCase())
  );

  const getStatus = (item) => {
    if (item.qty === 0) return 'Out of Stock';
    if (item.qty < item.min) return 'Low Stock';
    return 'Sufficient';
  };

  const getStatusStyle = (status) => {
    if (status === 'Sufficient')   return 'badge-completed';
    if (status === 'Low Stock')    return 'badge-pending';
    if (status === 'Out of Stock') return 'badge-cancelled';
    return '';
  };

  return (
    <div className="page">
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{materials.length}</span>
          <span className="summary-label">Total Materials</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#fbbf24' }}>
            {materials.filter((m) => getStatus(m) === 'Low Stock').length}
          </span>
          <span className="summary-label">Low Stock</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#a78bfa' }}>
            {new Set(materials.map((m) => m.supplier)).size}
          </span>
          <span className="summary-label">Suppliers</span>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Raw Materials</h3>
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search material or supplier..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn-primary">+ Add Material</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Material</th>
              <th>Supplier</th>
              <th>In Stock</th>
              <th>Min. Required</th>
              <th>Unit Cost</th>
              <th>Last Order</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => {
              const status = getStatus(m);
              return (
                <tr key={m.id}>
                  <td className="mono">{m.id}</td>
                  <td>🥛 {m.name}</td>
                  <td>{m.supplier}</td>
                  <td><strong>{m.qty}</strong> {m.unit}</td>
                  <td>{m.min} {m.unit}</td>
                  <td>{m.cost}</td>
                  <td>{m.lastOrder}</td>
                  <td>
                    <span className={`badge ${getStatusStyle(status)}`}>{status}</span>
                  </td>
                  <td>
                    <button className="btn-link">Reorder</button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan="9" className="empty-row">No materials found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RawMaterials;
