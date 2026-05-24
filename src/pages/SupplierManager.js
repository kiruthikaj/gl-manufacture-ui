import React, { useState } from 'react';
import './PageCommon.css';
import './SupplierManager.css';

const CATEGORIES = ['Cup', 'Stick', 'Lid', 'Essence', 'Cone', 'Oil', 'Milk Powder', 'Sugar', 'Packaging', 'Other'];

const initialSuppliers = [
  {
    id: 'SUP-001',
    name: 'Sri Packaging Works',
    contact: 'Ramesh Kumar',
    phone: '+91 98765 30001',
    email: 'ramesh@sripackaging.com',
    city: 'Coimbatore',
    address: '12, Industrial Area, Phase 2, Coimbatore – 641003',
    categories: ['Cup', 'Lid'],
    gst: '33ABCDE1234F1Z5',
    paymentTerms: 'Net 30',
    status: 'Active',
    since: 'Jan 2024',
    note: 'Reliable delivery. Offers bulk discount above 10,000 units.',
  },
  {
    id: 'SUP-002',
    name: 'National Stick Suppliers',
    contact: 'Suresh Babu',
    phone: '+91 98765 30002',
    email: 'suresh@nationalstick.com',
    city: 'Chennai',
    address: '45, Anna Salai, Chennai – 600002',
    categories: ['Stick', 'Cone'],
    gst: '33FGHIJ5678K2Z6',
    paymentTerms: 'Advance',
    status: 'Active',
    since: 'Mar 2024',
    note: 'Only wooden sticks. Lead time 5 days.',
  },
  {
    id: 'SUP-003',
    name: 'Flavor Masters India',
    contact: 'Priya Nair',
    phone: '+91 98765 30003',
    email: 'priya@flavormasters.in',
    city: 'Bangalore',
    address: '7, Brigade Road, Bangalore – 560001',
    categories: ['Essence', 'Oil'],
    gst: '29KLMNO9012P3Z7',
    paymentTerms: 'Net 15',
    status: 'Active',
    since: 'Nov 2023',
    note: 'Wide range of essences. Payment must be cleared before next order.',
  },
  {
    id: 'SUP-004',
    name: 'Dairy Direct Co.',
    contact: 'Anil Sharma',
    phone: '+91 98765 30004',
    email: 'anil@dairydirect.com',
    city: 'Pune',
    address: '23, MIDC, Pune – 411018',
    categories: ['Milk Powder', 'Oil'],
    gst: '27PQRST3456Q4Z8',
    paymentTerms: 'Net 30',
    status: 'Active',
    since: 'Feb 2024',
    note: 'Monthly contract. Price revision every quarter.',
  },
  {
    id: 'SUP-005',
    name: 'Cone Craft Industries',
    contact: 'Meena Pillai',
    phone: '+91 98765 30005',
    email: 'meena@conecraft.com',
    city: 'Madurai',
    address: '8, South Masi Street, Madurai – 625001',
    categories: ['Cone', 'Cup'],
    gst: '33UVWXY7890R5Z9',
    paymentTerms: 'Net 15',
    status: 'Active',
    since: 'Jun 2024',
    note: '',
  },
  {
    id: 'SUP-006',
    name: 'Sweet Supply Ltd.',
    contact: 'Ganesh Verma',
    phone: '+91 98765 30006',
    email: 'ganesh@sweetsupply.com',
    city: 'Delhi',
    address: '101, Wazirpur Industrial Area, Delhi – 110052',
    categories: ['Sugar', 'Milk Powder'],
    gst: '07ZABCD1234S6Z0',
    paymentTerms: 'Advance',
    status: 'Inactive',
    since: 'Sep 2023',
    note: 'Currently on hold due to quality issues in last batch.',
  },
  {
    id: 'SUP-007',
    name: 'AgroFresh Packaging',
    contact: 'Deepa Rao',
    phone: '+91 98765 30007',
    email: 'deepa@agrofresh.com',
    city: 'Hyderabad',
    address: '56, Kukatpally, Hyderabad – 500072',
    categories: ['Packaging', 'Lid', 'Cup'],
    gst: '36EFGHI5678T7Z1',
    paymentTerms: 'Net 30',
    status: 'Active',
    since: 'Jan 2025',
    note: 'New supplier. Good pricing on combo packs.',
  },
];

const CATEGORY_COLORS = {
  'Cup':         { bg: '#dbeafe', color: '#1e40af' },
  'Stick':       { bg: '#fce7f3', color: '#9d174d' },
  'Lid':         { bg: '#d1fae5', color: '#065f46' },
  'Essence':     { bg: '#fef9c3', color: '#713f12' },
  'Cone':        { bg: '#ede9fe', color: '#4c1d95' },
  'Oil':         { bg: '#ffedd5', color: '#7c2d12' },
  'Milk Powder': { bg: '#f0f9ff', color: '#0c4a6e' },
  'Sugar':       { bg: '#fdf4ff', color: '#6b21a8' },
  'Packaging':   { bg: '#f0fdf4', color: '#166534' },
  'Other':       { bg: '#f3f4f6', color: '#374151' },
};

function CategoryTag({ label }) {
  const style = CATEGORY_COLORS[label] || CATEGORY_COLORS['Other'];
  return (
    <span className="sup-cat-tag" style={{ background: style.bg, color: style.color }}>
      {label}
    </span>
  );
}

function SupplierManager() {
  const [suppliers, setSuppliers] = useState(initialSuppliers);
  const [search, setSearch]         = useState('');
  const [catFilter, setCatFilter]   = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [expanded, setExpanded]     = useState(null);
  const [openMenu, setOpenMenu]     = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showForm, setShowForm]     = useState(false);
  const [editId, setEditId]         = useState(null);
  const [toast, setToast]           = useState(null);

  /* ── Form state ── */
  const blankForm = { name: '', contact: '', phone: '', email: '', city: '', address: '', categories: [], gst: '', paymentTerms: 'Net 30', status: 'Active', note: '' };
  const [form, setForm] = useState(blankForm);
  const [formErrors, setFormErrors] = useState({});

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  /* ── Filtering ── */
  const filtered = suppliers.filter(s => {
    const q = search.toLowerCase();
    const matchSearch = !q || s.name.toLowerCase().includes(q) || s.contact.toLowerCase().includes(q) || s.city.toLowerCase().includes(q) || s.phone.includes(q);
    const matchCat    = catFilter === 'All' || s.categories.includes(catFilter);
    const matchStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  /* ── Stats ── */
  const activeCount   = suppliers.filter(s => s.status === 'Active').length;
  const coveredCats   = new Set(suppliers.flatMap(s => s.categories)).size;
  const inactiveCount = suppliers.filter(s => s.status === 'Inactive').length;

  /* ── Form helpers ── */
  const toggleCategory = (cat) => {
    setForm(f => ({
      ...f,
      categories: f.categories.includes(cat) ? f.categories.filter(c => c !== cat) : [...f.categories, cat],
    }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim())    errs.name    = 'Name is required';
    if (!form.contact.trim()) errs.contact = 'Contact person is required';
    if (!form.phone.trim())   errs.phone   = 'Phone is required';
    if (!form.city.trim())    errs.city    = 'City is required';
    if (form.categories.length === 0) errs.categories = 'Select at least one category';
    return errs;
  };

  const openAdd = () => {
    setEditId(null);
    setForm(blankForm);
    setFormErrors({});
    setShowForm(true);
  };

  const openEdit = (sup) => {
    setEditId(sup.id);
    setForm({ name: sup.name, contact: sup.contact, phone: sup.phone, email: sup.email, city: sup.city, address: sup.address, categories: [...sup.categories], gst: sup.gst, paymentTerms: sup.paymentTerms, status: sup.status, note: sup.note });
    setFormErrors({});
    setShowForm(true);
  };

  const saveForm = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }

    if (editId) {
      setSuppliers(prev => prev.map(s => s.id === editId ? { ...s, ...form } : s));
      showToast(`Supplier "${form.name}" updated`);
    } else {
      const newId = `SUP-${String(suppliers.length + 1).padStart(3, '0')}`;
      const today = new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      setSuppliers(prev => [...prev, { id: newId, since: today, ...form }]);
      showToast(`Supplier "${form.name}" added`);
    }
    setShowForm(false);
    setEditId(null);
  };

  const deleteSupplier = (id) => {
    const sup = suppliers.find(s => s.id === id);
    setSuppliers(prev => prev.filter(s => s.id !== id));
    setConfirmDelete(null);
    setExpanded(null);
    showToast(`Supplier "${sup.name}" removed`);
  };

  return (
    <div className="page">

      {/* Toast */}
      {toast && <div className="sup-toast">{toast}</div>}

      {/* Modal */}
      {showForm && (
        <div className="sup-overlay" onClick={() => setShowForm(false)}>
          <div className="sup-modal" onClick={e => e.stopPropagation()}>
            <div className="sup-modal-header">
              <h3>{editId ? 'Edit Supplier' : 'Add Supplier'}</h3>
              <button className="sup-modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>

            <div className="sup-modal-body">
              {/* Row 1 */}
              <div className="sup-form-row">
                <div className="sup-form-group">
                  <label>Business Name *</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Sri Packaging Works" />
                  {formErrors.name && <span className="sup-err">{formErrors.name}</span>}
                </div>
                <div className="sup-form-group">
                  <label>Contact Person *</label>
                  <input value={form.contact} onChange={e => setForm(f => ({ ...f, contact: e.target.value }))} placeholder="e.g. Ramesh Kumar" />
                  {formErrors.contact && <span className="sup-err">{formErrors.contact}</span>}
                </div>
              </div>

              {/* Row 2 */}
              <div className="sup-form-row">
                <div className="sup-form-group">
                  <label>Phone *</label>
                  <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 XXXXX" />
                  {formErrors.phone && <span className="sup-err">{formErrors.phone}</span>}
                </div>
                <div className="sup-form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="supplier@example.com" />
                </div>
              </div>

              {/* Row 3 */}
              <div className="sup-form-row">
                <div className="sup-form-group">
                  <label>City *</label>
                  <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="e.g. Coimbatore" />
                  {formErrors.city && <span className="sup-err">{formErrors.city}</span>}
                </div>
                <div className="sup-form-group">
                  <label>GST Number</label>
                  <input value={form.gst} onChange={e => setForm(f => ({ ...f, gst: e.target.value }))} placeholder="e.g. 33ABCDE1234F1Z5" />
                </div>
              </div>

              {/* Full address */}
              <div className="sup-form-group">
                <label>Address</label>
                <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Full address" />
              </div>

              {/* Row 4 */}
              <div className="sup-form-row">
                <div className="sup-form-group">
                  <label>Payment Terms</label>
                  <select value={form.paymentTerms} onChange={e => setForm(f => ({ ...f, paymentTerms: e.target.value }))}>
                    <option>Advance</option>
                    <option>Net 15</option>
                    <option>Net 30</option>
                    <option>Net 45</option>
                    <option>Net 60</option>
                    <option>COD</option>
                  </select>
                </div>
                <div className="sup-form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>

              {/* Categories */}
              <div className="sup-form-group">
                <label>Supply Categories *</label>
                <div className="sup-cat-picker">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      className={`sup-cat-pick-btn ${form.categories.includes(cat) ? 'selected' : ''}`}
                      onClick={() => toggleCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {formErrors.categories && <span className="sup-err">{formErrors.categories}</span>}
              </div>

              {/* Note */}
              <div className="sup-form-group">
                <label>Note</label>
                <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} placeholder="Any additional notes..." rows={2} />
              </div>
            </div>

            <div className="sup-modal-footer">
              <button className="btn-link" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn-primary" onClick={saveForm}>{editId ? 'Save Changes' : 'Add Supplier'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Summary strip */}
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{suppliers.length}</span>
          <span className="summary-label">Total Suppliers</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#34d399' }}>{activeCount}</span>
          <span className="summary-label">Active</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#f87171' }}>{inactiveCount}</span>
          <span className="summary-label">Inactive</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#a78bfa' }}>{coveredCats}</span>
          <span className="summary-label">Categories Covered</span>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Suppliers</h3>

          {/* Search */}
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search name, contact, city..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Category filter */}
          <div className="filter-tabs">
            <button className={`filter-tab ${catFilter === 'All' ? 'active' : ''}`} onClick={() => setCatFilter('All')}>All</button>
            {CATEGORIES.filter(c => c !== 'Other').map(cat => (
              <button key={cat} className={`filter-tab ${catFilter === cat ? 'active' : ''}`} onClick={() => setCatFilter(cat)}>{cat}</button>
            ))}
          </div>

          {/* Status filter */}
          <div className="filter-tabs">
            {['All', 'Active', 'Inactive'].map(s => (
              <button key={s} className={`filter-tab ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>{s}</button>
            ))}
          </div>

          <button className="btn-primary" onClick={openAdd}>+ Add Supplier</button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Business Name</th>
              <th>Contact Person</th>
              <th>Phone</th>
              <th>City</th>
              <th>Categories</th>
              <th>Payment Terms</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(sup => (
              <React.Fragment key={sup.id}>
                <tr
                  className={expanded === sup.id ? 'row-selected' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => { setExpanded(expanded === sup.id ? null : sup.id); setOpenMenu(null); }}
                >
                  <td><strong>{sup.name}</strong></td>
                  <td>{sup.contact}</td>
                  <td>{sup.phone}</td>
                  <td>{sup.city}</td>
                  <td>
                    <div className="sup-cat-list">
                      {sup.categories.map(c => <CategoryTag key={c} label={c} />)}
                    </div>
                  </td>
                  <td><span className="sup-terms">{sup.paymentTerms}</span></td>
                  <td className="sup-action-cell" onClick={e => e.stopPropagation()}>
                    <button
                      className="sup-dots-btn"
                      onClick={() => { setOpenMenu(openMenu === sup.id ? null : sup.id); setConfirmDelete(null); }}
                    >⋯</button>
                    {openMenu === sup.id && (
                      <div className="sup-dropdown">
                        <button className="sup-dd-item" onClick={() => { openEdit(sup); setOpenMenu(null); }}>✏️ Edit</button>
                        {confirmDelete === sup.id
                          ? (
                            <div className="sup-dd-confirm">
                              <span>Remove?</span>
                              <button className="sup-dd-yes" onClick={() => deleteSupplier(sup.id)}>Yes</button>
                              <button className="sup-dd-no"  onClick={() => setConfirmDelete(null)}>No</button>
                            </div>
                          )
                          : <button className="sup-dd-item sup-dd-danger" onClick={() => setConfirmDelete(sup.id)}>🗑️ Remove</button>
                        }
                      </div>
                    )}
                  </td>
                </tr>

                {/* Expanded detail row */}
                {expanded === sup.id && (
                  <tr className="sup-detail-row">
                    <td colSpan="7">
                      <div className="sup-detail-grid">
                        <div>
                          <span className="detail-label">Email</span>
                          <span>{sup.email || '—'}</span>
                        </div>
                        <div>
                          <span className="detail-label">Address</span>
                          <span>{sup.address || '—'}</span>
                        </div>
                        <div>
                          <span className="detail-label">GST Number</span>
                          <span className="mono">{sup.gst || '—'}</span>
                        </div>
                        <div>
                          <span className="detail-label">Payment Terms</span>
                          <span>{sup.paymentTerms}</span>
                        </div>
                        <div>
                          <span className="detail-label">Supplier Since</span>
                          <span>{sup.since}</span>
                        </div>
                        <div>
                          <span className="detail-label">Categories</span>
                          <div className="sup-cat-list" style={{ marginTop: 4 }}>
                            {sup.categories.map(c => <CategoryTag key={c} label={c} />)}
                          </div>
                        </div>
                        {sup.note && (
                          <div className="sup-detail-note-full">
                            <span className="detail-label">Note</span>
                            <span>{sup.note}</span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}

            {filtered.length === 0 && (
              <tr><td colSpan="7" className="empty-row">No suppliers found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SupplierManager;
