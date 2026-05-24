import React, { useState } from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import './Dashboard.css';

const weeklyTrend = [
  { day: 'Feb 15', revenue: 2100, units: 700 },
  { day: 'Feb 16', revenue: 2650, units: 883 },
  { day: 'Feb 17', revenue: 1980, units: 660 },
  { day: 'Feb 18', revenue: 3100, units: 1033 },
  { day: 'Feb 19', revenue: 2780, units: 926 },
  { day: 'Feb 20', revenue: 3450, units: 1150 },
  { day: 'Feb 21', revenue: 3248, units: 1042 },
];

const productSales = [
  { name: 'Vanilla Dream',    revenue: 1020, units: 340, color: '#ff6b9d' },
  { name: 'Choco Bliss',      revenue: 840,  units: 280, color: '#a78bfa' },
  { name: 'Strawberry Swirl', revenue: 630,  units: 210, color: '#f87171' },
  { name: 'Mango Tango',      revenue: 435,  units: 145, color: '#fbbf24' },
  { name: 'Mint Chip',        revenue: 201,  units: 67,  color: '#34d399' },
  { name: 'Caramel Crunch',   revenue: 122,  units: 49,  color: '#60a5fa' },
];

const RANGE_OPTIONS = ['7 Days', '30 Days', '90 Days'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 10, padding: '10px 14px', fontSize: '0.82rem', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
      <p style={{ fontWeight: 700, marginBottom: 4, color: '#1a1a2e' }}>{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color, margin: '2px 0' }}>
          {p.name}: <strong>{p.dataKey === 'revenue' ? `₹${p.value.toLocaleString()}` : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

function DashSalesAnalytics() {
  const [range, setRange] = useState('7 Days');
  const [chartType, setChartType] = useState('revenue');

  const totalRevenue = weeklyTrend.reduce((s, d) => s + d.revenue, 0);
  const totalUnits   = weeklyTrend.reduce((s, d) => s + d.units, 0);
  const bestProduct  = productSales[0].name;
  const growth       = '+12%';

  return (
    <div className="dash-section">
      {/* Summary */}
      <div className="dash-summary">
        {[
          { label: "This Week's Revenue", value: `₹${totalRevenue.toLocaleString()}`, color: '#ff6b9d' },
          { label: 'Units Sold',           value: totalUnits.toLocaleString(),        color: '#a78bfa' },
          { label: 'Best Seller',          value: bestProduct,                        color: '#34d399', small: true },
          { label: 'Week-on-Week Growth',  value: growth,                             color: '#fbbf24' },
        ].map((s) => (
          <div className="dash-stat" key={s.label}>
            <span className="dash-stat-value" style={{ color: s.color, fontSize: s.small ? '1rem' : undefined }}>{s.value}</span>
            <span className="dash-stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Overall Trend chart */}
      <div className="dash-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
          <h3 className="dash-card-title" style={{ margin: 0 }}>Overall Sales Trend</h3>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 4, background: '#f0f0f0', borderRadius: 8, padding: 3 }}>
              {['revenue', 'units'].map((k) => (
                <button
                  key={k}
                  onClick={() => setChartType(k)}
                  style={{
                    padding: '5px 12px', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
                    background: chartType === k ? 'white' : 'transparent',
                    color: chartType === k ? '#1a1a2e' : '#888',
                    boxShadow: chartType === k ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  {k === 'revenue' ? 'Revenue' : 'Units'}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 4, background: '#f0f0f0', borderRadius: 8, padding: 3 }}>
              {RANGE_OPTIONS.map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  style={{
                    padding: '5px 12px', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
                    background: range === r ? 'white' : 'transparent',
                    color: range === r ? '#1a1a2e' : '#888',
                    boxShadow: range === r ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={weeklyTrend} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#ff6b9d" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#ff6b9d" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#a78bfa" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#aaa' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#aaa' }} axisLine={false} tickLine={false}
              tickFormatter={(v) => chartType === 'revenue' ? `₹${v}` : v} />
            <Tooltip content={<CustomTooltip />} />
            {chartType === 'revenue' ? (
              <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#ff6b9d" strokeWidth={2.5}
                fill="url(#colorRevenue)" dot={{ r: 3, fill: '#ff6b9d' }} activeDot={{ r: 5 }} />
            ) : (
              <Area type="monotone" dataKey="units" name="Units" stroke="#a78bfa" strokeWidth={2.5}
                fill="url(#colorUnits)" dot={{ r: 3, fill: '#a78bfa' }} activeDot={{ r: 5 }} />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Product breakdown */}
      <div className="dash-charts-row">
        <div className="dash-card">
          <h3 className="dash-card-title">Revenue by Product</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={productSales} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#aaa' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => v.split(' ')[0]} />
              <YAxis tick={{ fontSize: 11, fill: '#aaa' }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `₹${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="revenue" name="Revenue" radius={[6, 6, 0, 0]}
                fill="url(#barGrad)" isAnimationActive>
                {productSales.map((entry, index) => (
                  <rect key={index} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dash-card">
          <h3 className="dash-card-title">Units Sold by Product</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '6px 10px', color: '#aaa', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid #f0f0f0' }}>Product</th>
                <th style={{ textAlign: 'right', padding: '6px 10px', color: '#aaa', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid #f0f0f0' }}>Units</th>
                <th style={{ textAlign: 'right', padding: '6px 10px', color: '#aaa', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid #f0f0f0' }}>Revenue</th>
                <th style={{ padding: '6px 10px', borderBottom: '1px solid #f0f0f0', width: 90 }}></th>
              </tr>
            </thead>
            <tbody>
              {productSales.map((p) => (
                <tr key={p.name}>
                  <td style={{ padding: '9px 10px', color: '#444', borderBottom: '1px solid #f9f9f9' }}>
                    <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: p.color, marginRight: 8 }}></span>
                    {p.name}
                  </td>
                  <td style={{ padding: '9px 10px', textAlign: 'right', fontWeight: 600, color: '#1a1a2e', borderBottom: '1px solid #f9f9f9' }}>{p.units}</td>
                  <td style={{ padding: '9px 10px', textAlign: 'right', color: '#888', borderBottom: '1px solid #f9f9f9' }}>₹{p.revenue}</td>
                  <td style={{ padding: '9px 10px', borderBottom: '1px solid #f9f9f9' }}>
                    <div className="fill-bar">
                      <div className="fill-bar-inner" style={{ width: `${(p.units / 340) * 100}%`, background: p.color }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default DashSalesAnalytics;
