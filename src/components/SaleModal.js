import React, { useState, useEffect } from 'react';
import './SaleModal.css';

const CLIENTS = [
  'Sweet Tooth Cafe', 'Frosty Corner', 'The Ice House', 'Chill & Grill',
  'Sundae Funday', 'Polar Express Cafe', 'Arctic Bites',
];

const PRODUCTS = [
  { name: 'Vanilla Dream',    price: 3.00 },
  { name: 'Choco Bliss',      price: 3.00 },
  { name: 'Strawberry Swirl', price: 3.00 },
  { name: 'Mango Tango',      price: 3.00 },
  { name: 'Mint Chip',        price: 8.00 },
  { name: 'Lemon Zest',       price: 8.00 },
  { name: 'Caramel Crunch',   price: 2.50 },
  { name: 'Waffle Cones',     price: 0.30 },
];

const PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Credit Card', 'Debit Card', 'NEFT / RTGS'];

const today = () => new Date().toISOString().split('T')[0];

const emptyLine = () => ({
  id: Date.now() + Math.random(),
  product: PRODUCTS[0].name,
  price: PRODUCTS[0].price,
  qty: 1,
});

function SaleModal({ onClose, onSave }) {
  const [date, setDate]             = useState(today());
  const [client, setClient]         = useState(CLIENTS[0]);
  const [lines, setLines]           = useState([emptyLine()]);
  const [settlement, setSettlement] = useState('unpaid'); // 'unpaid' | 'partial' | 'settled'
  const [payAmt, setPayAmt]         = useState('');
  const [payDate, setPayDate]       = useState(today());
  const [payMode, setPayMode]       = useState('Cash');
  const [payNote, setPayNote]       = useState('');
  const [errors, setErrors]         = useState({});

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const updateLine = (id, field, value) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        if (field === 'product') {
          const found = PRODUCTS.find((p) => p.name === value);
          return { ...l, product: value, price: found ? found.price : l.price };
        }
        return { ...l, [field]: field === 'qty' ? Math.max(1, Number(value)) : value };
      })
    );
  };

  const addLine    = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (id) => { if (lines.length > 1) setLines((prev) => prev.filter((l) => l.id !== id)); };

  const billTotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

  /* When switching to settled, auto-fill payAmt with billTotal */
  const handleSettlementChange = (val) => {
    setSettlement(val);
    if (val === 'settled') setPayAmt(billTotal.toFixed(2));
    if (val === 'unpaid')  setPayAmt('');
    setErrors({});
  };

  const validate = () => {
    const e = {};
    if (!date)   e.date   = 'Select a date.';
    if (!client) e.client = 'Select a client.';
    lines.forEach((l, i) => {
      if (!l.product) e[`product_${i}`] = 'Select a product.';
      if (!l.qty || l.qty < 1) e[`qty_${i}`] = 'Min qty 1.';
    });
    if (settlement === 'partial') {
      const v = parseFloat(payAmt);
      if (!payAmt || isNaN(v) || v <= 0) e.payAmt = 'Enter a valid payment amount.';
      else if (v >= billTotal) e.payAmt = `Partial amount must be less than ₹${billTotal.toFixed(2)}.`;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const initialPayment =
      settlement !== 'unpaid'
        ? {
            amount: settlement === 'settled' ? billTotal : parseFloat(payAmt),
            date: payDate,
            mode: payMode,
            note: payNote.trim() || (settlement === 'settled' ? 'Full payment' : 'Partial payment'),
          }
        : null;
    onSave({ date, client, lines, total: billTotal, initialPayment });
    onClose();
  };

  const formatDate = (d) => {
    const dt = new Date(d + 'T00:00:00');
    return dt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 className="modal-title">New Sale Bill</h2>
            <p className="modal-sub">Add a new sales record with multiple products</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="modal-body">

          {/* Date + Client */}
          <div className="modal-row-2">
            <div className="form-field">
              <label>Date <span className="required">*</span></label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={errors.date ? 'input-error' : ''} />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>
            <div className="form-field">
              <label>Client <span className="required">*</span></label>
              <select value={client} onChange={(e) => setClient(e.target.value)} className={errors.client ? 'input-error' : ''}>
                <option value="">— Select client —</option>
                {CLIENTS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.client && <span className="field-error">{errors.client}</span>}
            </div>
          </div>

          {/* Products */}
          <div className="products-section">
            <div className="products-header">
              <span className="products-title">Products</span>
              <button className="btn-add-line" onClick={addLine}>+ Add Product</button>
            </div>
            <div className="products-table-wrap">
              <table className="products-table">
                <thead>
                  <tr><th>#</th><th>Product</th><th>Unit Price</th><th>Qty</th><th>Line Total</th><th></th></tr>
                </thead>
                <tbody>
                  {lines.map((line, idx) => (
                    <tr key={line.id}>
                      <td className="line-num">{idx + 1}</td>
                      <td>
                        <select value={line.product} onChange={(e) => updateLine(line.id, 'product', e.target.value)}
                          className={`line-select${errors[`product_${idx}`] ? ' input-error' : ''}`}>
                          {PRODUCTS.map((p) => <option key={p.name} value={p.name}>{p.name}</option>)}
                        </select>
                      </td>
                      <td className="line-price">₹{line.price.toFixed(2)}</td>
                      <td>
                        <input type="number" min="1" value={line.qty}
                          onChange={(e) => updateLine(line.id, 'qty', e.target.value)}
                          className={`line-qty${errors[`qty_${idx}`] ? ' input-error' : ''}`} />
                      </td>
                      <td className="line-total">₹{(line.price * line.qty).toFixed(2)}</td>
                      <td>
                        <button className="btn-remove-line" onClick={() => removeLine(line.id)} disabled={lines.length === 1} title="Remove">✕</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bill Summary */}
          <div className="bill-summary">
            <div className="bill-summary-row">
              <span>Subtotal ({lines.reduce((s, l) => s + l.qty, 0)} items)</span>
              <span>₹{billTotal.toFixed(2)}</span>
            </div>
            <div className="bill-summary-row total-row">
              <span>Bill Total</span>
              <span>₹{billTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* ── Settlement Section ── */}
          <div className="settlement-section">
            <div className="settlement-label">Initial Settlement</div>
            <div className="settlement-options">
              {[
                { val: 'unpaid',  icon: '🔴', label: 'Unpaid',        desc: 'No payment collected yet' },
                { val: 'partial', icon: '🟡', label: 'Partial',       desc: 'Partial payment received' },
                { val: 'settled', icon: '🟢', label: 'Fully Settled', desc: 'Bill paid in full' },
              ].map((opt) => (
                <label key={opt.val} className={`settlement-option ${settlement === opt.val ? 'selected' : ''}`}>
                  <input type="radio" name="settlement" value={opt.val} checked={settlement === opt.val} onChange={() => handleSettlementChange(opt.val)} />
                  <span className="sopt-icon">{opt.icon}</span>
                  <div>
                    <div className="sopt-label">{opt.label}</div>
                    <div className="sopt-desc">{opt.desc}</div>
                  </div>
                </label>
              ))}
            </div>

            {settlement !== 'unpaid' && (
              <div className="settlement-fields">
                <div className="modal-row-2">
                  <div className="form-field">
                    <label>
                      {settlement === 'settled' ? 'Payment Amount' : 'Amount Paid'} <span className="required">*</span>
                    </label>
                    <div className="pm-amount-wrap">
                      <span className="pm-currency">₹</span>
                      <input
                        type="number" min="0.01" step="0.01"
                        value={settlement === 'settled' ? billTotal.toFixed(2) : payAmt}
                        readOnly={settlement === 'settled'}
                        onChange={(e) => setPayAmt(e.target.value)}
                        className={`pm-input${errors.payAmt ? ' input-error' : ''}${settlement === 'settled' ? ' readonly-amt' : ''}`}
                        placeholder="0.00"
                      />
                    </div>
                    {errors.payAmt && <span className="field-error">{errors.payAmt}</span>}
                  </div>
                  <div className="form-field">
                    <label>Payment Date <span className="required">*</span></label>
                    <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} />
                  </div>
                </div>
                <div className="modal-row-2">
                  <div className="form-field">
                    <label>Payment Mode</label>
                    <select value={payMode} onChange={(e) => setPayMode(e.target.value)} className="pay-note-input">
                      {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Payment Note <span className="optional">(optional)</span></label>
                    <input
                      type="text"
                      value={payNote}
                      onChange={(e) => setPayNote(e.target.value)}
                      placeholder="Any additional notes..."
                      className="pay-note-input"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Preview */}
          {client && date && (
            <div className="bill-preview">
              <span>📋</span>
              <span>
                Bill for <strong>{client}</strong> · {formatDate(date)} · {lines.length} product{lines.length > 1 ? 's' : ''} · <strong>₹{billTotal.toFixed(2)}</strong>
                {settlement !== 'unpaid' && (
                  <> · <span className={settlement === 'settled' ? 'preview-settled' : 'preview-partial'}>
                    {settlement === 'settled' ? '✅ Fully paid' : `🟡 ₹${payAmt || '0'} partial`}
                  </span></>
                )}
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSave}>Save Sale Bill</button>
        </div>
      </div>
    </div>
  );
}

export default SaleModal;
