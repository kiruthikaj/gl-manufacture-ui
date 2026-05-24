import React, { useState } from 'react';
import './Dashboard.css';

const clientBalances = [
  { id: 'CLT-03', client: 'The Ice House',      contact: 'Lisa Chen',       invoiced: 5400, paid: 3800, dueDate: 'Feb 15, 2026', daysOverdue: 6  },
  { id: 'CLT-05', client: 'Sundae Funday',       contact: 'Nina Patel',      invoiced: 780,  paid: 400,  dueDate: 'Feb 18, 2026', daysOverdue: 3  },
  { id: 'CLT-07', client: 'Arctic Bites',        contact: 'Sophie Williams', invoiced: 420,  paid: 0,    dueDate: 'Feb 20, 2026', daysOverdue: 1  },
  { id: 'CLT-02', client: 'Frosty Corner',       contact: 'James Rivera',    invoiced: 2150, paid: 1900, dueDate: 'Feb 23, 2026', daysOverdue: -2 },
  { id: 'CLT-04', client: 'Chill & Grill',       contact: 'Tom Baker',       invoiced: 1850, paid: 1700, dueDate: 'Feb 24, 2026', daysOverdue: -3 },
  { id: 'CLT-01', client: 'Sweet Tooth Cafe',    contact: 'Maria Santos',    invoiced: 3200, paid: 3200, dueDate: 'Feb 10, 2026', daysOverdue: 0  },
  { id: 'CLT-06', client: 'Polar Express Cafe',  contact: 'Carlos Gomez',    invoiced: 2900, paid: 2900, dueDate: 'Feb 14, 2026', daysOverdue: 0  },
];

// Sort: overdue first (most overdue at top), then due soon, then settled/paid
const sorted = [...clientBalances].sort((a, b) => b.daysOverdue - a.daysOverdue);

const getStatus = (item) => {
  const outstanding = item.invoiced - item.paid;
  if (outstanding === 0) return 'Settled';
  if (item.daysOverdue > 0) return 'Overdue';
  if (item.daysOverdue >= -3) return 'Due Soon';
  return 'On Track';
};

const getRowClass = (item) => {
  const status = getStatus(item);
  if (status === 'Overdue')  return 'tr-overdue';
  if (status === 'Due Soon') return 'tr-due-soon';
  return '';
};

const getBadgeClass = (status) => {
  if (status === 'Overdue')  return 'badge-overdue';
  if (status === 'Due Soon') return 'badge-due-soon';
  if (status === 'Settled')  return 'badge-in-stock';
  return 'badge-on-track';
};

function DashClientBalances() {
  const [filter, setFilter] = useState('All');

  const totalOutstanding = clientBalances.reduce((s, c) => s + Math.max(0, c.invoiced - c.paid), 0);
  const overdueCount     = clientBalances.filter((c) => getStatus(c) === 'Overdue').length;
  const withBalance      = clientBalances.filter((c) => c.invoiced - c.paid > 0).length;
  const collectedMonth   = clientBalances.reduce((s, c) => s + c.paid, 0);

  const filters = ['All', 'Overdue', 'Due Soon', 'On Track', 'Settled'];

  const filtered = sorted.filter((c) => {
    if (filter === 'All') return true;
    return getStatus(c) === filter;
  });

  return (
    <div className="dash-section">
      {/* Summary */}
      <div className="dash-summary">
        {[
          { label: 'Total Outstanding', value: `₹${totalOutstanding.toLocaleString()}`, color: '#f87171' },
          { label: 'Overdue Clients',   value: overdueCount,                            color: '#fbbf24' },
          { label: 'Clients w/ Balance',value: withBalance,                             color: '#a78bfa' },
          { label: 'Collected (Total)', value: `₹${collectedMonth.toLocaleString()}`,   color: '#34d399' },
        ].map((s) => (
          <div className="dash-stat" key={s.label}>
            <span className="dash-stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="dash-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="dash-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
          <h3 className="dash-card-title" style={{ margin: 0, flex: 1 }}>Client Payment Status</h3>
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

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
          <thead>
            <tr>
              {['Client', 'Contact', 'Invoiced', 'Paid', 'Outstanding', 'Due Date', 'Days Overdue', 'Status'].map((h) => (
                <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: '#aaa', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', borderBottom: '1px solid #f0f0f0' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => {
              const outstanding = c.invoiced - c.paid;
              const status = getStatus(c);
              return (
                <tr key={c.id} className={getRowClass(c)}>
                  <td style={{ padding: '11px 12px', fontWeight: 600, color: '#1a1a2e', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>{c.client}</td>
                  <td style={{ padding: '11px 12px', color: '#666', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>{c.contact}</td>
                  <td style={{ padding: '11px 12px', color: '#444', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>₹{c.invoiced.toLocaleString()}</td>
                  <td style={{ padding: '11px 12px', color: '#34d399', fontWeight: 600, borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>₹{c.paid.toLocaleString()}</td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>
                    <strong style={{ color: outstanding > 0 ? '#f87171' : '#34d399' }}>
                      ₹{outstanding.toLocaleString()}
                    </strong>
                  </td>
                  <td style={{ padding: '11px 12px', color: '#666', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>{c.dueDate}</td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>
                    {c.daysOverdue > 0 ? (
                      <span style={{ color: '#f87171', fontWeight: 700 }}>+{c.daysOverdue} days</span>
                    ) : c.daysOverdue < 0 ? (
                      <span style={{ color: '#34d399' }}>{Math.abs(c.daysOverdue)} days left</span>
                    ) : (
                      <span style={{ color: '#aaa' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '11px 12px', borderBottom: '1px solid #f9f9f9', verticalAlign: 'middle' }}>
                    <span className={`badge ${getBadgeClass(status)}`}>{status}</span>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', color: '#bbb', padding: 32 }}>No records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Overdue callout */}
      {overdueCount > 0 && filter === 'All' && (
        <div style={{ background: '#fff5f5', border: '1.5px solid #fca5a5', borderRadius: 12, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: '1.4rem' }}>⚠️</span>
          <div>
            <p style={{ margin: 0, fontWeight: 600, color: '#7f1d1d', fontSize: '0.9rem' }}>
              {overdueCount} client{overdueCount > 1 ? 's have' : ' has'} overdue balances totalling ₹{clientBalances.filter(c => getStatus(c) === 'Overdue').reduce((s, c) => s + (c.invoiced - c.paid), 0).toLocaleString()}
            </p>
            <p style={{ margin: '2px 0 0', color: '#b91c1c', fontSize: '0.8rem' }}>Follow up promptly to maintain cash flow.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashClientBalances;
