import React, { useRef, useState } from 'react';
import EditClientModal from '../components/EditClientModal';
import './PageCommon.css';

const initialClients = [
  { id: 'CLT-01', name: 'Sweet Tooth Cafe',   contact: 'Maria Santos',    phone: '+91 9876501010', email: 'maria@sweettooth.com',  city: 'New York',    orders: 24, totalSpent: '₹3,200', status: 'Active',   since: 'Jan 2024' },
  { id: 'CLT-02', name: 'Frosty Corner',      contact: 'James Rivera',    phone: '+91 9876502020', email: 'james@frostycorner.com', city: 'Brooklyn',    orders: 18, totalSpent: '₹2,150', status: 'Active',   since: 'Mar 2024' },
  { id: 'CLT-03', name: 'The Ice House',      contact: 'Lisa Chen',       phone: '+91 9876503030', email: 'lisa@icehouse.com',      city: 'Queens',      orders: 32, totalSpent: '₹5,400', status: 'Active',   since: 'Nov 2023' },
  { id: 'CLT-04', name: 'Chill & Grill',      contact: 'Tom Baker',       phone: '+91 9876504040', email: 'tom@chillandgrill.com',  city: 'Manhattan',   orders: 12, totalSpent: '₹1,850', status: 'Active',   since: 'Jun 2024' },
  { id: 'CLT-05', name: 'Sundae Funday',      contact: 'Nina Patel',      phone: '+91 9876505050', email: 'nina@sundaefunday.com',  city: 'Bronx',       orders: 8,  totalSpent: '₹780',   status: 'Inactive', since: 'Sep 2024' },
  { id: 'CLT-06', name: 'Polar Express Cafe', contact: 'Carlos Gomez',    phone: '+91 9876506060', email: 'carlos@polarexp.com',   city: 'Staten Island',orders: 20, totalSpent: '₹2,900', status: 'Active',   since: 'Feb 2024' },
  { id: 'CLT-07', name: 'Arctic Bites',       contact: 'Sophie Williams', phone: '+91 9876507070', email: 'sophie@arcticbites.com',city: 'New Jersey',  orders: 5,  totalSpent: '₹420',   status: 'New',      since: 'Feb 2026' },
];

function ClientManager() {
  const [clients, setClients] = useState(initialClients);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [editingClientId, setEditingClientId] = useState(null);
  const editFormRef = useRef(null);

  const editingClient = clients.find((c) => c.id === editingClientId) || null;

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.contact.toLowerCase().includes(search.toLowerCase()) ||
      c.city.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusStyle = (status) => {
    if (status === 'Active')   return 'badge-completed';
    if (status === 'Inactive') return 'badge-cancelled';
    if (status === 'New')      return 'badge-processing';
    return '';
  };

  const formatTotalSpent = (value) => {
    const numeric = Number(String(value).replace(/[^\d.]/g, ''));
    if (Number.isNaN(numeric)) return '₹0';
    return `₹${numeric.toLocaleString()}`;
  };

  const formatPhoneDisplay = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '').slice(-10);
    if (digits.length !== 10) return phone;
    return `+91 ${digits.slice(0, 5)}-${digits.slice(5)}`;
  };

  const handleRemoveClient = (id) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
    if (selected === id) setSelected(null);
    if (editingClientId === id) setEditingClientId(null);
  };

  const handleUpdateClient = (e) => {
    e.preventDefault();
    if (!editingClientId || !editFormRef.current) return;

    const form = editFormRef.current;
    const nextOrders = Number.parseInt(form.orders.value, 10);
    const phoneDigits = String(form.phoneDigits.value || '').replace(/\D/g, '').slice(0, 10);
    if (phoneDigits.length !== 10) return;

    setClients((prev) =>
      prev.map((c) =>
        c.id === editingClientId
          ? {
              ...c,
              name: form.name.value.trim(),
              contact: form.contact.value.trim(),
              phone: `+91 ${phoneDigits}`,
              city: form.city.value.trim(),
              orders: Number.isNaN(nextOrders) ? c.orders : nextOrders,
              totalSpent: formatTotalSpent(form.totalSpent.value),
              status: form.status.value,
            }
          : c
      )
    );

    setEditingClientId(null);
  };

  return (
    <div className="page">
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{clients.length}</span>
          <span className="summary-label">Total Clients</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#34d399' }}>
            {clients.filter((c) => c.status === 'Active').length}
          </span>
          <span className="summary-label">Active</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#60a5fa' }}>
            {clients.filter((c) => c.status === 'New').length}
          </span>
          <span className="summary-label">New This Month</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#ff6b9d' }}>
            ₹{clients.reduce((s, c) => s + parseFloat(c.totalSpent.replace(/[₹,]/g, '')), 0).toLocaleString()}
          </span>
          <span className="summary-label">Total Revenue</span>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Clients</h3>
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search by name, contact, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn-primary">+ Add Client</button>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Business Name</th>
              <th>Contact</th>
              <th>Phone</th>
              <th>City</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id}
                className={selected === c.id ? 'row-selected' : ''}
                onClick={() => setSelected(selected === c.id ? null : c.id)}
                style={{ cursor: 'pointer' }}
              >
                <td className="mono">{c.id}</td>
                <td><strong>{c.name}</strong></td>
                <td>{c.contact}</td>
                <td>{formatPhoneDisplay(c.phone)}</td>
                <td>{c.city}</td>
                <td>{c.orders}</td>
                <td><strong>{c.totalSpent}</strong></td>
                <td>
                  <span className={`badge ${getStatusStyle(c.status)}`}>{c.status}</span>
                </td>
                <td onClick={(e) => e.stopPropagation()}>
                  <button className="btn-link" onClick={() => setEditingClientId(c.id)}>Edit</button>
                  <button className="btn-link" style={{ color: '#f87171' }} onClick={() => handleRemoveClient(c.id)}>Remove</button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan="9" className="empty-row">No clients found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selected && (() => {
        const client = clients.find((c) => c.id === selected);
        return (
          <div className="card detail-card">
            <h3 className="card-title">Client Details — {client.name}</h3>
            <div className="detail-grid">
              <div><span className="detail-label">Contact Person</span><span>{client.contact}</span></div>
              <div><span className="detail-label">Email</span><span>{client.email}</span></div>
              <div><span className="detail-label">Phone</span><span>{formatPhoneDisplay(client.phone)}</span></div>
              <div><span className="detail-label">City</span><span>{client.city}</span></div>
              <div><span className="detail-label">Member Since</span><span>{client.since}</span></div>
              <div><span className="detail-label">Total Orders</span><span>{client.orders}</span></div>
              <div><span className="detail-label">Total Spent</span><span>{client.totalSpent}</span></div>
              <div><span className="detail-label">Status</span>
                <span className={`badge ${getStatusStyle(client.status)}`}>{client.status}</span>
              </div>
            </div>
          </div>
        );
      })()}

      <EditClientModal
        editingClient={editingClient}
        editFormRef={editFormRef}
        onSubmit={handleUpdateClient}
        onClose={() => setEditingClientId(null)}
      />
    </div>
  );
}

export default ClientManager;
