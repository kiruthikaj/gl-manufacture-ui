import React, { useState } from 'react';
import './PageCommon.css';
import './Purchases.css';

const todayISO = new Date().toISOString().slice(0, 10);

const SUPPLIERS = [
  { id: 'SUP-001', name: 'Sri Packaging Works' },
  { id: 'SUP-002', name: 'National Stick Suppliers' },
  { id: 'SUP-003', name: 'Flavor Masters India' },
  { id: 'SUP-004', name: 'Dairy Direct Co.' },
  { id: 'SUP-005', name: 'Cone Craft Industries' },
  { id: 'SUP-006', name: 'Sweet Supply Ltd.' },
  { id: 'SUP-007', name: 'AgroFresh Packaging' },
];

const MATERIALS = [
  'Cup', 'Lid', 'Ice Cream Stick', 'Waffle Cone', 'Cone Cup',
  'Vanilla Essence', 'Strawberry Essence', 'Mango Essence', 'Chocolate Essence',
  'Coconut Oil', 'Palm Oil', 'Milk Powder', 'Sugar', 'Cocoa Powder',
  'Food Color', 'Stabilizer', 'Packaging Box', 'Wrapper',
];

const UNITS = ['pcs', 'kg', 'L', 'g', 'ml', 'packet', 'box', 'dozen'];
const PAY_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'NEFT/RTGS'];

/* ── helpers ── */
const fmt = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const getPaid    = (po) => po.payments.reduce((s, p) => s + p.amount, 0);
const getPayStatus = (po) => {
  const paid = getPaid(po);
  if (paid >= po.orderTotal) return 'Paid';
  if (paid > 0)              return 'Partial';
  return 'Unpaid';
};
const getDeliveryStatus = (po) => {
  if (po.receivedDate) return 'Received';
  if (po.expectedDate < todayISO) return 'Overdue';
  return 'Pending';
};

/* ── seed data ── */
const initialPurchases = [
  {
    id: 'PO-001', date: '2026-03-01',
    supplier: 'Sri Packaging Works', supplierId: 'SUP-001',
    items: [
      { material: 'Cup', qty: 10000, unit: 'pcs', rate: 0.50, total: 5000 },
      { material: 'Lid', qty: 10000, unit: 'pcs', rate: 0.30, total: 3000 },
    ],
    orderTotal: 8000,
    expectedDate: '2026-03-05',
    receivedDate: '2026-03-06',
    payments: [
      { date: '2026-03-01', amount: 4000, mode: 'Bank Transfer', note: 'Advance' },
      { date: '2026-03-07', amount: 4000, mode: 'Cash',          note: 'Final payment on delivery' },
    ],
  },
  {
    id: 'PO-002', date: '2026-03-05',
    supplier: 'Flavor Masters India', supplierId: 'SUP-003',
    items: [
      { material: 'Vanilla Essence',    qty: 10, unit: 'L', rate: 850, total: 8500 },
      { material: 'Strawberry Essence', qty: 5,  unit: 'L', rate: 750, total: 3750 },
    ],
    orderTotal: 12250,
    expectedDate: '2026-03-10',
    receivedDate: '2026-03-11',
    payments: [
      { date: '2026-03-05', amount: 5000, mode: 'UPI',          note: 'Advance' },
      { date: '2026-03-12', amount: 5000, mode: 'Bank Transfer', note: 'Partial payment' },
    ],
  },
  {
    id: 'PO-003', date: '2026-03-10',
    supplier: 'Dairy Direct Co.', supplierId: 'SUP-004',
    items: [
      { material: 'Milk Powder', qty: 50, unit: 'kg', rate: 320, total: 16000 },
    ],
    orderTotal: 16000,
    expectedDate: '2026-03-14',
    receivedDate: '2026-03-14',
    payments: [
      { date: '2026-03-14', amount: 16000, mode: 'Bank Transfer', note: 'Full payment on delivery' },
    ],
  },
  {
    id: 'PO-004', date: '2026-03-15',
    supplier: 'National Stick Suppliers', supplierId: 'SUP-002',
    items: [
      { material: 'Ice Cream Stick', qty: 20000, unit: 'pcs', rate: 0.15, total: 3000 },
      { material: 'Waffle Cone',     qty: 2000,  unit: 'pcs', rate: 2.50, total: 5000 },
    ],
    orderTotal: 8000,
    expectedDate: '2026-03-20',
    receivedDate: '2026-03-19',
    payments: [
      { date: '2026-03-15', amount: 3000, mode: 'Cash', note: 'Advance' },
    ],
  },
  {
    id: 'PO-005', date: '2026-03-20',
    supplier: 'Cone Craft Industries', supplierId: 'SUP-005',
    items: [
      { material: 'Cone Cup', qty: 5000, unit: 'pcs', rate: 1.20, total: 6000 },
    ],
    orderTotal: 6000,
    expectedDate: '2026-03-25',
    receivedDate: null,
    payments: [],
  },
  {
    id: 'PO-006', date: '2026-03-22',
    supplier: 'Dairy Direct Co.', supplierId: 'SUP-004',
    items: [
      { material: 'Coconut Oil', qty: 20, unit: 'L',  rate: 180, total: 3600 },
      { material: 'Milk Powder', qty: 25, unit: 'kg', rate: 320, total: 8000 },
    ],
    orderTotal: 11600,
    expectedDate: '2026-03-26',
    receivedDate: null,
    payments: [
      { date: '2026-03-22', amount: 5000, mode: 'Bank Transfer', note: 'Advance' },
    ],
  },
  {
    id: 'PO-007', date: '2026-03-25',
    supplier: 'AgroFresh Packaging', supplierId: 'SUP-007',
    items: [
      { material: 'Cup', qty: 8000, unit: 'pcs', rate: 0.55, total: 4400 },
      { material: 'Lid', qty: 8000, unit: 'pcs', rate: 0.32, total: 2560 },
    ],
    orderTotal: 6960,
    expectedDate: '2026-03-30',
    receivedDate: null,
    payments: [],
  },
];

let nextPoNum = 8;

/* ══════════════════════════════════════════
   NEW PURCHASE MODAL
══════════════════════════════════════════ */
function NewPurchaseModal({ onClose, onSave }) {
  const blankLine = { material: '', qty: '', unit: 'pcs', rate: '', total: 0 };
  const [supplier,     setSupplier]     = useState('');
  const [orderDate,    setOrderDate]    = useState(todayISO);
  const [expectedDate, setExpectedDate] = useState('');
  const [lines,        setLines]        = useState([{ ...blankLine }]);
  const [withPayment,  setWithPayment]  = useState(false);
  const [payAmt,       setPayAmt]       = useState('');
  const [payDate,      setPayDate]      = useState(todayISO);
  const [payMode,      setPayMode]      = useState('Cash');
  const [payNote,      setPayNote]      = useState('');
  const [errors,       setErrors]       = useState({});

  React.useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const updateLine = (idx, field, val) => {
    setLines(prev => {
      const next = prev.map((l, i) => {
        if (i !== idx) return l;
        const updated = { ...l, [field]: val };
        const qty  = parseFloat(field === 'qty'  ? val : updated.qty)  || 0;
        const rate = parseFloat(field === 'rate' ? val : updated.rate) || 0;
        updated.total = +(qty * rate).toFixed(2);
        return updated;
      });
      return next;
    });
  };

  const addLine    = () => setLines(p => [...p, { ...blankLine }]);
  const removeLine = (idx) => setLines(p => p.filter((_, i) => i !== idx));

  const orderTotal = lines.reduce((s, l) => s + (l.total || 0), 0);

  const validate = () => {
    const e = {};
    if (!supplier)                 e.supplier    = 'Select a supplier';
    if (!expectedDate)             e.expectedDate = 'Expected delivery date required';
    if (expectedDate && expectedDate < orderDate) e.expectedDate = 'Cannot be before order date';
    const validLines = lines.filter(l => l.material.trim() && parseFloat(l.qty) > 0 && parseFloat(l.rate) > 0);
    if (validLines.length === 0)   e.lines       = 'Add at least one item with material, qty and rate';
    if (withPayment) {
      const a = parseFloat(payAmt);
      if (!a || a <= 0)            e.payAmt      = 'Enter a valid payment amount';
      if (a > orderTotal)          e.payAmt      = 'Payment cannot exceed order total';
    }
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    const validLines = lines.filter(l => l.material.trim() && parseFloat(l.qty) > 0 && parseFloat(l.rate) > 0);
    onSave({
      supplierName: supplier,
      orderDate,
      expectedDate,
      lines: validLines,
      orderTotal,
      initialPayment: withPayment
        ? { amount: parseFloat(payAmt), date: payDate, mode: payMode, note: payNote || 'Initial payment' }
        : null,
    });
  };

  return (
    <div className="pur-overlay" onClick={onClose}>
      <div className="pur-modal" onClick={e => e.stopPropagation()}>

        <div className="pur-modal-header">
          <h3>New Purchase Order</h3>
          <button className="pur-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="pur-modal-body">
          {/* Supplier + Dates */}
          <div className="pur-form-row">
            <div className="pur-form-group" style={{ flex: 2 }}>
              <label>Supplier *</label>
              <select value={supplier} onChange={e => setSupplier(e.target.value)} className={errors.supplier ? 'pur-input-error' : ''}>
                <option value="">Select supplier...</option>
                {SUPPLIERS.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
              </select>
              {errors.supplier && <span className="pur-err">{errors.supplier}</span>}
            </div>
            <div className="pur-form-group">
              <label>Order Date</label>
              <input type="date" value={orderDate} max={todayISO} onChange={e => setOrderDate(e.target.value)} />
            </div>
            <div className="pur-form-group">
              <label>Expected Delivery *</label>
              <input type="date" value={expectedDate} min={orderDate} onChange={e => setExpectedDate(e.target.value)} className={errors.expectedDate ? 'pur-input-error' : ''} />
              {errors.expectedDate && <span className="pur-err">{errors.expectedDate}</span>}
            </div>
          </div>

          {/* Item lines */}
          <div className="pur-section-label">Materials / Items *</div>
          {errors.lines && <span className="pur-err" style={{ marginBottom: 6, display: 'block' }}>{errors.lines}</span>}

          <div className="pur-items-table">
            <div className="pur-items-header">
              <span style={{ flex: 2 }}>Material</span>
              <span style={{ width: 80 }}>Qty</span>
              <span style={{ width: 80 }}>Unit</span>
              <span style={{ width: 96 }}>Rate (₹)</span>
              <span style={{ width: 100 }}>Total (₹)</span>
              <span style={{ width: 32 }}></span>
            </div>

            {lines.map((line, idx) => (
              <div key={idx} className="pur-item-row">
                <div style={{ flex: 2 }}>
                  <input
                    list="pur-materials-list"
                    placeholder="Material name"
                    value={line.material}
                    onChange={e => updateLine(idx, 'material', e.target.value)}
                  />
                  <datalist id="pur-materials-list">
                    {MATERIALS.map(m => <option key={m} value={m} />)}
                  </datalist>
                </div>
                <input
                  type="number" min="0" placeholder="0"
                  value={line.qty}
                  onChange={e => updateLine(idx, 'qty', e.target.value)}
                  style={{ width: 80 }}
                />
                <select
                  value={line.unit}
                  onChange={e => updateLine(idx, 'unit', e.target.value)}
                  style={{ width: 80 }}
                >
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                <input
                  type="number" min="0" step="0.01" placeholder="0.00"
                  value={line.rate}
                  onChange={e => updateLine(idx, 'rate', e.target.value)}
                  style={{ width: 96 }}
                />
                <span className="pur-line-total">
                  {line.total > 0 ? `₹${line.total.toLocaleString('en-IN')}` : '—'}
                </span>
                <button className="pur-remove-line" onClick={() => removeLine(idx)} disabled={lines.length === 1}>✕</button>
              </div>
            ))}
          </div>

          <div className="pur-items-footer">
            <button className="btn-link" onClick={addLine}>+ Add Item</button>
            <div className="pur-order-total">
              Order Total: <strong>₹{orderTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong>
            </div>
          </div>

          {/* Initial payment */}
          <div className="pur-pay-toggle">
            <label className="pur-checkbox-label">
              <input type="checkbox" checked={withPayment} onChange={e => setWithPayment(e.target.checked)} />
              Record initial payment
            </label>
          </div>

          {withPayment && (
            <div className="pur-pay-section">
              <div className="pur-form-row">
                <div className="pur-form-group">
                  <label>Amount (₹) *</label>
                  <input type="number" min="0" step="0.01" placeholder="0.00" value={payAmt} onChange={e => setPayAmt(e.target.value)} className={errors.payAmt ? 'pur-input-error' : ''} />
                  {errors.payAmt && <span className="pur-err">{errors.payAmt}</span>}
                </div>
                <div className="pur-form-group">
                  <label>Payment Date</label>
                  <input type="date" value={payDate} max={todayISO} onChange={e => setPayDate(e.target.value)} />
                </div>
                <div className="pur-form-group">
                  <label>Mode</label>
                  <select value={payMode} onChange={e => setPayMode(e.target.value)}>
                    {PAY_MODES.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="pur-form-group">
                <label>Note</label>
                <input type="text" placeholder="e.g. Advance payment" value={payNote} onChange={e => setPayNote(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <div className="pur-modal-footer">
          <button className="btn-link" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Create Purchase Order</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   RECORD PAYMENT MODAL
══════════════════════════════════════════ */
function RecordPaymentModal({ po, onClose, onSave }) {
  const paid    = getPaid(po);
  const balance = po.orderTotal - paid;
  const [amount, setAmount] = useState(String(+balance.toFixed(2)));
  const [date,   setDate]   = useState(todayISO);
  const [mode,   setMode]   = useState('Cash');
  const [note,   setNote]   = useState('');
  const [error,  setError]  = useState('');

  React.useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [onClose]);

  const handleSave = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0)    { setError('Enter a valid amount'); return; }
    if (amt > balance + 0.01){ setError(`Amount exceeds balance of ₹${balance.toFixed(2)}`); return; }
    onSave({ amount: amt, date, mode, note: note || 'Payment' });
  };

  const paidPct = Math.round((paid / po.orderTotal) * 100);

  return (
    <div className="pur-overlay" onClick={onClose}>
      <div className="pur-modal pur-pay-modal" onClick={e => e.stopPropagation()}>
        <div className="pur-modal-header">
          <h3>Record Payment — {po.id}</h3>
          <button className="pur-modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="pur-modal-body">
          {/* PO summary */}
          <div className="pur-pay-summary">
            <div className="pur-pay-sup">{po.supplier}</div>
            <div className="pur-pay-meta-row">
              <span>Order Total</span><strong>₹{po.orderTotal.toLocaleString('en-IN')}</strong>
            </div>
            <div className="pur-pay-meta-row">
              <span>Paid so far</span><strong style={{ color: '#059669' }}>₹{paid.toLocaleString('en-IN')}</strong>
            </div>
            <div className="pur-pay-meta-row">
              <span>Balance Due</span><strong style={{ color: '#dc2626' }}>₹{balance.toLocaleString('en-IN')}</strong>
            </div>
            <div className="pur-pay-bar-wrap">
              <div className="pur-pay-bar"><div className="pur-pay-bar-fill" style={{ width: `${paidPct}%` }} /></div>
              <span>{paidPct}% paid</span>
            </div>
          </div>

          {/* Payment history */}
          {po.payments.length > 0 && (
            <div className="payment-history" style={{ marginBottom: 16 }}>
              <div className="ph-title">Previous Payments</div>
              {po.payments.map((p, i) => (
                <div key={i} className="ph-row">
                  <div className="ph-dot" />
                  <div className="ph-date">{fmt(p.date)}</div>
                  <div className="ph-amount">₹{p.amount.toLocaleString('en-IN')}</div>
                  <span className="ph-mode">{p.mode}</span>
                  <div className="ph-note">{p.note}</div>
                </div>
              ))}
            </div>
          )}

          {/* New payment fields */}
          <div className="pur-form-row">
            <div className="pur-form-group">
              <label>Amount (₹) *</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input type="number" min="0.01" step="0.01" value={amount} onChange={e => { setAmount(e.target.value); setError(''); }} style={{ flex: 1 }} />
                <button className="btn-link" style={{ whiteSpace: 'nowrap' }} onClick={() => setAmount(String(+balance.toFixed(2)))}>Pay Full</button>
              </div>
              {error && <span className="pur-err">{error}</span>}
            </div>
            <div className="pur-form-group">
              <label>Date</label>
              <input type="date" value={date} max={todayISO} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="pur-form-group">
              <label>Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)}>
                {PAY_MODES.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
          </div>
          <div className="pur-form-group">
            <label>Note</label>
            <input type="text" placeholder="e.g. Final settlement" value={note} onChange={e => setNote(e.target.value)} />
          </div>
        </div>

        <div className="pur-modal-footer">
          <button className="btn-link" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Record Payment</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   PURCHASES PAGE
══════════════════════════════════════════ */
const PAY_FILTERS = ['All', 'Paid', 'Partial', 'Unpaid'];
const DEL_FILTERS = ['All', 'Received', 'Pending', 'Overdue'];

function Purchases() {
  const [purchases, setPurchases]         = useState(initialPurchases);
  const [expanded,  setExpanded]          = useState(null);
  const [openMenu,  setOpenMenu]          = useState(null);
  const [confirmDel, setConfirmDel]       = useState(null);
  const [showNewPO,  setShowNewPO]        = useState(false);
  const [payingPO,   setPayingPO]         = useState(null);
  const [search,     setSearch]           = useState('');
  const [payFilter,  setPayFilter]        = useState('All');
  const [delFilter,  setDelFilter]        = useState('All');
  const [toast,      setToast]            = useState(null);

  React.useEffect(() => {
    if (!openMenu) return;
    const h = () => { setOpenMenu(null); setConfirmDel(null); };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, [openMenu]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 4000); };

  /* ── derived stats ── */
  const totalValue       = purchases.reduce((s, p) => s + p.orderTotal, 0);
  const totalPaidAmt     = purchases.reduce((s, p) => s + getPaid(p), 0);
  const totalOutstanding = totalValue - totalPaidAmt;
  const pendingDelivery  = purchases.filter(p => !p.receivedDate).length;
  const overdueCount     = purchases.filter(p => getDeliveryStatus(p) === 'Overdue').length;

  /* ── filter ── */
  const filtered = purchases.filter(po => {
    const q = search.toLowerCase();
    const matchSearch = !q ||
      po.id.toLowerCase().includes(q) ||
      po.supplier.toLowerCase().includes(q) ||
      po.items.some(i => i.material.toLowerCase().includes(q));
    const matchPay = payFilter === 'All' || getPayStatus(po) === payFilter;
    const matchDel = delFilter === 'All' || getDeliveryStatus(po) === delFilter;
    return matchSearch && matchPay && matchDel;
  });

  /* ── handlers ── */
  const handleCreatePO = ({ supplierName, orderDate, expectedDate, lines, orderTotal, initialPayment }) => {
    const id = `PO-${String(nextPoNum++).padStart(3, '0')}`;
    const newPO = {
      id,
      date: orderDate,
      supplier: supplierName,
      supplierId: SUPPLIERS.find(s => s.name === supplierName)?.id || '',
      items: lines.map(l => ({
        material: l.material,
        qty: parseFloat(l.qty),
        unit: l.unit,
        rate: parseFloat(l.rate),
        total: l.total,
      })),
      orderTotal,
      expectedDate,
      receivedDate: null,
      payments: initialPayment
        ? [{ date: initialPayment.date, amount: initialPayment.amount, mode: initialPayment.mode, note: initialPayment.note }]
        : [],
    };
    setPurchases(prev => [newPO, ...prev]);
    setShowNewPO(false);
    showToast(`✅ ${id} created — ${lines.length} item${lines.length > 1 ? 's' : ''} · ₹${orderTotal.toLocaleString('en-IN')}`);
  };

  const handleRecordPayment = (poId, { amount, date, mode, note }) => {
    setPurchases(prev => prev.map(po =>
      po.id !== poId ? po : { ...po, payments: [...po.payments, { date, amount, mode, note }] }
    ));
    setPayingPO(null);
    showToast(`💳 ₹${amount.toLocaleString('en-IN')} recorded for ${poId}`);
  };

  const handleMarkReceived = (poId) => {
    setPurchases(prev => prev.map(po =>
      po.id !== poId ? po : { ...po, receivedDate: todayISO }
    ));
    setOpenMenu(null);
    showToast(`📦 ${poId} marked as received`);
  };

  const handleDelete = (poId) => {
    setPurchases(prev => prev.filter(po => po.id !== poId));
    setConfirmDel(null);
    setOpenMenu(null);
    if (expanded === poId) setExpanded(null);
    showToast(`🗑️ ${poId} deleted`);
  };

  return (
    <div className="page">
      {toast && <div className="pur-toast">{toast}</div>}

      {showNewPO && <NewPurchaseModal onClose={() => setShowNewPO(false)} onSave={handleCreatePO} />}
      {payingPO  && (
        <RecordPaymentModal
          po={payingPO}
          onClose={() => setPayingPO(null)}
          onSave={(data) => handleRecordPayment(payingPO.id, data)}
        />
      )}

      {/* Summary strip */}
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{purchases.length}</span>
          <span className="summary-label">Total Orders</span>
        </div>
        <div className="summary-item">
          <span className="summary-value">₹{totalValue.toLocaleString('en-IN')}</span>
          <span className="summary-label">Total Value</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#f87171' }}>₹{totalOutstanding.toLocaleString('en-IN')}</span>
          <span className="summary-label">Outstanding</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#fbbf24' }}>{pendingDelivery}</span>
          <span className="summary-label">Awaiting Delivery</span>
        </div>
        {overdueCount > 0 && (
          <div className="summary-item">
            <span className="summary-value" style={{ color: '#f87171' }}>{overdueCount}</span>
            <span className="summary-label">Overdue</span>
          </div>
        )}
      </div>

      {/* Overdue alert */}
      {overdueCount > 0 && (
        <div className="pur-alert">
          <span>⚠️</span>
          <span><strong>{overdueCount} order{overdueCount > 1 ? 's' : ''}</strong> past expected delivery date — follow up with supplier</span>
        </div>
      )}

      {/* Table card */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Purchase Orders</h3>
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search PO, supplier, material..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {PAY_FILTERS.map(f => (
              <button key={f} className={`filter-tab ${payFilter === f ? 'active' : ''}`} onClick={() => setPayFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="filter-tabs">
            {DEL_FILTERS.map(f => (
              <button key={f} className={`filter-tab ${delFilter === f ? 'active' : ''}`} onClick={() => setDelFilter(f)}>{f}</button>
            ))}
          </div>
          <button className="btn-primary" onClick={() => setShowNewPO(true)}>+ New Purchase</button>
        </div>

        <table className="data-table pur-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}></th>
              <th>PO ID</th>
              <th>Order Date</th>
              <th>Supplier</th>
              <th>Items</th>
              <th>Order Total</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Delivery</th>
              <th>Payment</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(po => {
              const paid       = getPaid(po);
              const balance    = +(po.orderTotal - paid).toFixed(2);
              const payStatus  = getPayStatus(po);
              const delStatus  = getDeliveryStatus(po);
              const paidPct    = Math.round((paid / po.orderTotal) * 100);
              const isExpanded = expanded === po.id;

              return (
                <React.Fragment key={po.id}>
                  <tr className={`pur-row pur-del-${delStatus.toLowerCase()}`}>
                    <td>
                      <button
                        className={`expand-btn ${isExpanded ? 'open' : ''}`}
                        onClick={() => setExpanded(isExpanded ? null : po.id)}
                      >▸</button>
                    </td>
                    <td className="mono bill-id">{po.id}</td>
                    <td>{fmt(po.date)}</td>
                    <td><strong>{po.supplier}</strong></td>
                    <td><span className="items-badge">{po.items.length} item{po.items.length > 1 ? 's' : ''}</span></td>
                    <td><strong>₹{po.orderTotal.toLocaleString('en-IN')}</strong></td>
                    <td>
                      <div className="paid-cell">
                        <span className="paid-amt">₹{paid.toLocaleString('en-IN')}</span>
                        <div className="paid-bar"><div className="paid-bar-fill" style={{ width: `${paidPct}%` }} /></div>
                      </div>
                    </td>
                    <td>
                      <span className={`balance-amt ${balance > 0 ? 'balance-due' : 'balance-clear'}`}>
                        ₹{balance.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td>
                      <div className="pur-del-cell">
                        <span className={`pur-del-badge pur-del-${delStatus.toLowerCase()}`}>{delStatus}</span>
                        {po.receivedDate
                          ? <span className="pur-del-date">Rcvd: {fmt(po.receivedDate)}</span>
                          : <span className="pur-del-date">Exp: {fmt(po.expectedDate)}</span>
                        }
                      </div>
                    </td>
                    <td>
                      <span className={`pur-pay-badge pur-pay-${payStatus.toLowerCase()}`}>{payStatus}</span>
                    </td>
                    <td>
                      <div className="kebab-wrap" onClick={e => e.stopPropagation()}>
                        <button
                          className={`kebab-btn${openMenu === po.id ? ' active' : ''}`}
                          onClick={() => { setOpenMenu(openMenu === po.id ? null : po.id); setConfirmDel(null); }}
                        >&#8942;</button>
                        {openMenu === po.id && (
                          <div className="kebab-menu">
                            {confirmDel === po.id ? (
                              <div className="kebab-confirm">
                                <span className="kebab-confirm-text">Delete this order?</span>
                                <div className="kebab-confirm-btns">
                                  <button className="kebab-confirm-yes" onClick={() => handleDelete(po.id)}>Delete</button>
                                  <button className="kebab-confirm-no" onClick={() => { setConfirmDel(null); setOpenMenu(null); }}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                {payStatus !== 'Paid' && (
                                  <button className="kebab-item" onClick={() => { setPayingPO(po); setOpenMenu(null); }}>
                                    <span className="ki-icon">💳</span> Record Payment
                                  </button>
                                )}
                                {!po.receivedDate && (
                                  <button className="kebab-item" onClick={() => handleMarkReceived(po.id)}>
                                    <span className="ki-icon">📦</span> Mark as Received
                                  </button>
                                )}
                                <div className="kebab-divider" />
                                <button className="kebab-item kebab-item-danger" onClick={() => setConfirmDel(po.id)}>
                                  <span className="ki-icon">🗑️</span> Delete Order
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded row */}
                  {isExpanded && (
                    <tr className="expanded-row">
                      <td colSpan={11}>
                        <div className="expanded-products">
                          <div style={{ flex: 1 }}>
                            {/* Items table */}
                            <table className="product-lines-table">
                              <thead>
                                <tr>
                                  <th>Material</th>
                                  <th>Qty</th>
                                  <th>Unit</th>
                                  <th>Rate (₹)</th>
                                  <th>Total (₹)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {po.items.map((item, i) => (
                                  <tr key={i}>
                                    <td>📦 {item.material}</td>
                                    <td>{item.qty.toLocaleString('en-IN')}</td>
                                    <td>{item.unit}</td>
                                    <td>₹{item.rate.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                    <td><strong>₹{item.total.toLocaleString('en-IN')}</strong></td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot>
                                <tr>
                                  <td colSpan={4} style={{ textAlign: 'right', fontWeight: 600, padding: '10px 16px', color: '#888' }}>Order Total</td>
                                  <td style={{ fontWeight: 700, padding: '10px 16px', color: '#1a1a2e' }}>₹{po.orderTotal.toLocaleString('en-IN')}</td>
                                </tr>
                              </tfoot>
                            </table>

                            {/* Payment history */}
                            {po.payments.length > 0 ? (
                              <div className="payment-history">
                                <div className="ph-title">Payment History</div>
                                {po.payments.map((p, i) => (
                                  <div key={i} className="ph-row">
                                    <div className="ph-dot" />
                                    <div className="ph-date">{fmt(p.date)}</div>
                                    <div className="ph-amount">₹{p.amount.toLocaleString('en-IN')}</div>
                                    <span className="ph-mode">{p.mode}</span>
                                    <div className="ph-note">{p.note}</div>
                                  </div>
                                ))}
                                <div className="ph-total-row">
                                  <span>Total Paid</span>
                                  <span>₹{paid.toLocaleString('en-IN')} / ₹{po.orderTotal.toLocaleString('en-IN')}</span>
                                </div>
                              </div>
                            ) : (
                              <div className="payment-history ph-empty">No payments recorded yet.</div>
                            )}
                          </div>

                          {/* Side summary panel */}
                          <div className="expanded-payment-summary">
                            <div className="eps-row">
                              <span>Order Total</span><span>₹{po.orderTotal.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="eps-row eps-paid">
                              <span>Paid</span><span>₹{paid.toLocaleString('en-IN')}</span>
                            </div>
                            <div className={`eps-row eps-balance ${balance > 0 ? 'eps-due' : 'eps-clear'}`}>
                              <span>Balance</span><span>₹{balance.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ marginTop: 8 }}>
                              <div style={{ height: 6, background: '#e0e0e0', borderRadius: 999, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${paidPct}%`, background: balance > 0 ? '#f59e0b' : '#34d399', borderRadius: 999 }} />
                              </div>
                              <span style={{ fontSize: '0.74rem', color: '#aaa', marginTop: 4, display: 'block' }}>{paidPct}% paid</span>
                            </div>
                            <div className="pur-exp-delivery">
                              <span className="detail-label">Order Date</span>
                              <span>{fmt(po.date)}</span>
                              <span className="detail-label" style={{ marginTop: 8 }}>Expected</span>
                              <span>{fmt(po.expectedDate)}</span>
                              <span className="detail-label" style={{ marginTop: 8 }}>Received</span>
                              <span>{po.receivedDate ? fmt(po.receivedDate) : '—'}</span>
                              <span className="detail-label" style={{ marginTop: 8 }}>Status</span>
                              <span className={`pur-del-badge pur-del-${getDeliveryStatus(po).toLowerCase()}`} style={{ marginTop: 2 }}>
                                {getDeliveryStatus(po)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={11} className="empty-row">No purchase orders found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Purchases;
