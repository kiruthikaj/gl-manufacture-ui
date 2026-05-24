import React, { useState, useEffect } from 'react';
import './PaymentModal.css';

const PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Credit Card', 'Debit Card', 'NEFT / RTGS'];

const getAmountPaid = (bill) => bill.payments.reduce((s, p) => s + p.amount, 0);
const today = () => new Date().toISOString().split('T')[0];

const formatDate = (d) => {
  const dt = new Date(d + 'T00:00:00');
  return dt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
};

function PaymentModal({ bill, onClose, onSave }) {
  const amountPaid = getAmountPaid(bill);
  const balance    = +(bill.billTotal - amountPaid).toFixed(2);

  const [amount, setAmount] = useState('');
  const [date, setDate]     = useState(today());
  const [mode, setMode]     = useState('Cash');
  const [note, setNote]     = useState('');
  const [error, setError]   = useState('');

  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleFull = () => setAmount(balance.toFixed(2));

  const handleSubmit = () => {
    const val = parseFloat(amount);
    if (!amount || isNaN(val) || val <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }
    if (val > balance) {
      setError(`Amount cannot exceed balance due (₹${balance.toFixed(2)}).`);
      return;
    }
    onSave({ amount: val, date: formatDate(date), mode, note: note.trim() || 'Payment received' });
  };

  const paidPct  = Math.round((amountPaid / bill.billTotal) * 100);
  const newPaid  = Math.min(bill.billTotal, amountPaid + (parseFloat(amount) || 0));
  const newPct   = Math.round((newPaid / bill.billTotal) * 100);

  return (
    <div className="pm-overlay" onClick={onClose}>
      <div className="pm-dialog" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="pm-header">
          <div>
            <h2 className="pm-title">Record Payment</h2>
            <p className="pm-sub">{bill.billId} · {bill.client}</p>
          </div>
          <button className="pm-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="pm-body">

          {/* Bill overview */}
          <div className="pm-overview">
            <div className="pm-ov-row"><span>Bill Total</span><strong>₹{bill.billTotal.toFixed(2)}</strong></div>
            <div className="pm-ov-row"><span>Already Paid</span><strong className="pm-green">₹{amountPaid.toFixed(2)}</strong></div>
            <div className="pm-ov-row pm-balance-row"><span>Balance Due</span><strong className="pm-red">₹{balance.toFixed(2)}</strong></div>
          </div>

          {/* Payment history mini-list */}
          {bill.payments.length > 0 && (
            <div className="pm-history">
              <div className="pm-history-title">Payment History</div>
              {bill.payments.map((p, i) => (
                <div key={i} className="pm-history-row">
                  <span className="pm-h-dot" />
                  <span className="pm-h-date">{p.date}</span>
                  <span className="pm-h-amt">₹{p.amount.toFixed(2)}</span>
                  {p.mode && <span className="pm-h-mode">{p.mode}</span>}
                  <span className="pm-h-note">{p.note}</span>
                </div>
              ))}
            </div>
          )}

          {/* Progress bar */}
          <div className="pm-progress-section">
            <div className="pm-progress-labels">
              <span>Payment progress</span>
              <span>{newPct}%</span>
            </div>
            <div className="pm-progress-track">
              <div className="pm-progress-paid" style={{ width: `${paidPct}%` }} />
              {parseFloat(amount) > 0 && (
                <div className="pm-progress-new" style={{ width: `${newPct - paidPct}%` }} />
              )}
            </div>
            <div className="pm-progress-legend">
              <span><span className="pm-dot pm-dot-paid" />Paid</span>
              <span><span className="pm-dot pm-dot-new" />New payment</span>
              <span><span className="pm-dot pm-dot-due" />Due</span>
            </div>
          </div>

          {/* Amount input */}
          <div className="pm-input-section">
            <label className="pm-label">Payment Amount <span className="pm-required">*</span></label>
            <div className="pm-input-row">
              <div className="pm-amount-wrap">
                <span className="pm-currency">₹</span>
                <input
                  type="number" min="0.01" step="0.01" max={balance}
                  placeholder="0.00" value={amount}
                  onChange={(e) => { setAmount(e.target.value); setError(''); }}
                  className={`pm-input ${error ? 'pm-input-error' : ''}`}
                  autoFocus
                />
              </div>
              <button className="pm-btn-full" onClick={handleFull}>Pay Full</button>
            </div>
            {error && <span className="pm-error">{error}</span>}
          </div>

          {/* Date + Mode */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div className="pm-input-section" style={{ flex: 1 }}>
              <label className="pm-label">Payment Date <span className="pm-required">*</span></label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="pm-date-input" />
            </div>
            <div className="pm-input-section" style={{ flex: 1 }}>
              <label className="pm-label">Payment Mode</label>
              <select value={mode} onChange={(e) => setMode(e.target.value)} className="pm-date-input">
                {PAYMENT_MODES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
          </div>

          {/* Note */}
          <div className="pm-input-section">
            <label className="pm-label">Note <span style={{ fontSize: '0.74rem', color: '#bbb', fontWeight: 400 }}>(optional)</span></label>
            <input
              type="text" value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="Any additional notes..."
              className="pm-note-input"
            />
          </div>

          {/* Preview */}
          {parseFloat(amount) > 0 && parseFloat(amount) <= balance && (
            <div className="pm-preview">
              <span>After this payment on <strong>{formatDate(date)}</strong>:</span>
              <span>
                <strong>₹{newPaid.toFixed(2)}</strong> paid of ₹{bill.billTotal.toFixed(2)} ·{' '}
                <strong className={newPaid >= bill.billTotal ? 'pm-green' : 'pm-red'}>
                  {newPaid >= bill.billTotal ? '✅ Fully Settled' : `₹${(bill.billTotal - newPaid).toFixed(2)} remaining`}
                </strong>
              </span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pm-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="pm-btn-save" onClick={handleSubmit}>Record Payment</button>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;
