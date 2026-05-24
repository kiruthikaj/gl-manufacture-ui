import React, { useState, useEffect } from 'react';
import './SaleModal.css';
import './DiscountModal.css';

const PRODUCTS = [
  'Vanilla Dream', 'Choco Bliss', 'Strawberry Swirl', 'Mango Tango',
  'Mint Chip', 'Lemon Zest', 'Caramel Crunch', 'Waffle Cones',
];

const today = () => new Date().toISOString().split('T')[0];

const fmtDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

const effPct = (buy, free) => ((free / (buy + free)) * 100).toFixed(1);

const emptyLine = () => ({
  id: Date.now() + Math.random(),
  product: PRODUCTS[0],
  buyQty: '',
  freeQty: '',
});

function DiscountModal({ discount, onClose, onSave }) {
  const isEdit = !!discount;

  const [name,      setName]      = useState(discount?.name      || '');
  const [startDate, setStartDate] = useState(discount?.startDate || today());
  const [endDate,   setEndDate]   = useState(discount?.endDate   || '');
  const [note,      setNote]      = useState(discount?.note      || '');
  const [lines,     setLines]     = useState(() =>
    discount?.lines?.length
      ? discount.lines.map((l) => ({ id: Date.now() + Math.random(), ...l, buyQty: String(l.buyQty), freeQty: String(l.freeQty) }))
      : [emptyLine()]
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  /* line management */
  const addLine    = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (id) => { if (lines.length > 1) setLines((prev) => prev.filter((l) => l.id !== id)); };
  const updateLine = (id, field, value) =>
    setLines((prev) => prev.map((l) => l.id !== id ? l : { ...l, [field]: value }));

  /* totals for footer preview */
  const totalDays = startDate && endDate && endDate >= startDate
    ? Math.round((new Date(endDate + 'T00:00:00') - new Date(startDate + 'T00:00:00')) / 86400000) + 1
    : null;

  const validLines = lines.filter((l) => parseInt(l.buyQty) > 0 && parseInt(l.freeQty) > 0);

  /* validation */
  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = 'Enter an offer name.';
    if (!startDate)   e.startDate = 'Select a start date.';
    if (!endDate)     e.endDate   = 'Select an end date.';
    if (startDate && endDate && endDate < startDate)
      e.endDate = 'End date must be on or after start date.';
    lines.forEach((l, i) => {
      if (!l.buyQty  || parseInt(l.buyQty)  < 1) e[`buyQty_${i}`]  = 'Min 1';
      if (!l.freeQty || parseInt(l.freeQty) < 1) e[`freeQty_${i}`] = 'Min 1';
    });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({
      name: name.trim(),
      startDate,
      endDate,
      note: note.trim(),
      lines: lines.map((l) => ({ product: l.product, buyQty: parseInt(l.buyQty), freeQty: parseInt(l.freeQty) })),
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="dm-dialog" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{isEdit ? 'Edit Offer' : 'New Discount Offer'}</h2>
            <p className="modal-sub">Set validity dates and add one or more products with Buy X → Get Y Free deals</p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="modal-body">

          {/* Offer name */}
          <div className="form-field">
            <label>Offer Name <span className="required">*</span></label>
            <input
              type="text" value={name} autoFocus
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Valentine Season Deal"
              className={errors.name ? 'input-error' : ''}
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          {/* Validity dates */}
          <div className="modal-row-2">
            <div className="form-field">
              <label>Start Date <span className="required">*</span></label>
              <input
                type="date" value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={errors.startDate ? 'input-error' : ''}
              />
              {errors.startDate && <span className="field-error">{errors.startDate}</span>}
            </div>
            <div className="form-field">
              <label>End Date <span className="required">*</span></label>
              <input
                type="date" value={endDate} min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={errors.endDate ? 'input-error' : ''}
              />
              {errors.endDate && <span className="field-error">{errors.endDate}</span>}
            </div>
          </div>

          {/* Note */}
          <div className="form-field">
            <label>Note <span className="optional">(optional)</span></label>
            <input
              type="text" value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Valentine & end-of-month promotion"
            />
          </div>

          {/* ── Products section ── */}
          <div className="dm-lines-section">
            <div className="dm-lines-header">
              <span className="dm-lines-title">
                Products in this Offer <span className="required">*</span>
              </span>
              <button className="dm-add-line" onClick={addLine}>+ Add Product</button>
            </div>

            <div className="dm-lines-table-wrap">
              <table className="dm-lines-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Buy Qty</th>
                    <th>Free Qty</th>
                    <th>Eff. Discount</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((line, idx) => {
                    const bq  = parseInt(line.buyQty)  || 0;
                    const fq  = parseInt(line.freeQty) || 0;
                    const pct = bq > 0 && fq > 0 ? effPct(bq, fq) : null;
                    return (
                      <tr key={line.id}>
                        <td className="dm-l-num">{idx + 1}</td>
                        <td>
                          <select
                            value={line.product}
                            onChange={(e) => updateLine(line.id, 'product', e.target.value)}
                            className="dm-l-select"
                          >
                            {PRODUCTS.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </td>
                        <td>
                          <div className="dm-l-qty-wrap">
                            <input
                              type="number" min="1" value={line.buyQty}
                              onChange={(e) => updateLine(line.id, 'buyQty', e.target.value)}
                              placeholder="100"
                              className={`dm-l-qty-input${errors[`buyQty_${idx}`] ? ' input-error' : ''}`}
                            />
                            <span className="dm-l-unit">pcs</span>
                          </div>
                          {errors[`buyQty_${idx}`] && <div className="field-error">{errors[`buyQty_${idx}`]}</div>}
                        </td>
                        <td>
                          <div className="dm-l-qty-wrap">
                            <input
                              type="number" min="1" value={line.freeQty}
                              onChange={(e) => updateLine(line.id, 'freeQty', e.target.value)}
                              placeholder="20"
                              className={`dm-l-qty-input${errors[`freeQty_${idx}`] ? ' input-error' : ''}`}
                            />
                            <span className="dm-l-unit">pcs</span>
                          </div>
                          {errors[`freeQty_${idx}`] && <div className="field-error">{errors[`freeQty_${idx}`]}</div>}
                        </td>
                        <td>
                          {pct
                            ? <span className="dm-l-pct">{pct}% off</span>
                            : <span className="dm-l-pct dm-l-pct-empty">—</span>
                          }
                        </td>
                        <td>
                          <button
                            className="dm-remove-line"
                            onClick={() => removeLine(line.id)}
                            disabled={lines.length === 1}
                            title="Remove"
                          >✕</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Live Preview ── */}
          {validLines.length > 0 && (
            <div className="dm-preview">
              <div className="dm-preview-label">Offer Preview</div>
              <div className="dm-preview-lines">
                {validLines.map((line, i) => {
                  const bq  = parseInt(line.buyQty);
                  const fq  = parseInt(line.freeQty);
                  const pct = effPct(bq, fq);
                  return (
                    <div key={i} className="dm-prev-line">
                      <span className="dm-prev-product">🍦 {line.product}</span>
                      <div className="dm-prev-chips">
                        <span className="dm-deal-chip dm-chip-buy">Buy {bq}</span>
                        <span className="dm-deal-sym">+</span>
                        <span className="dm-deal-chip dm-chip-free">{fq} Free</span>
                        <span className="dm-deal-sym">=</span>
                        <span className="dm-deal-chip dm-chip-total">{bq + fq} pcs</span>
                      </div>
                      <span className="dm-prev-pct">{pct}% off</span>
                    </div>
                  );
                })}
              </div>
              {startDate && endDate && endDate >= startDate && (
                <div className="dm-preview-validity">
                  <span>📅 Valid: <strong>{fmtDate(startDate)}</strong> – <strong>{fmtDate(endDate)}</strong></span>
                  {totalDays && <span className="dm-prev-dur">{totalDays} days</span>}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSave}>
            {isEdit ? 'Save Changes' : 'Create Offer'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DiscountModal;
