import React from 'react';
import './BillViewModal.css';

const getAmountPaid = (bill) => bill.payments.reduce((s, p) => s + p.amount, 0);

const getPaymentStatus = (bill) => {
  const paid = getAmountPaid(bill);
  if (paid >= bill.billTotal) return 'Settled';
  if (paid > 0)              return 'Partial';
  return 'Unpaid';
};

function BillViewModal({ bill, onClose }) {
  const amountPaid = getAmountPaid(bill);
  const status     = getPaymentStatus(bill);
  const balance    = +(bill.billTotal - amountPaid).toFixed(2);
  const paidPct    = Math.round((amountPaid / bill.billTotal) * 100);

  return (
    <div className="bvm-overlay" onClick={onClose}>
      <div className="bvm-dialog" onClick={(e) => e.stopPropagation()}>

        {/* Toolbar */}
        <div className="bvm-toolbar">
          <button className="bvm-btn-print" onClick={() => window.print()}>🖨 Print</button>
          <button className="bvm-close" onClick={onClose}>✕</button>
        </div>

        {/* Receipt */}
        <div className="bvm-receipt">

          {/* Header */}
          <div className="bvm-receipt-header">
            <div className="bvm-brand">
              <span className="bvm-brand-icon">🍨</span>
              <div>
                <h2>Good Luck</h2>
                <p><em style={{ color: '#ff9a9e', fontSize: '0.8rem' }}>events made special</em></p>
              </div>
            </div>
            <div className="bvm-bill-meta">
              <div className="bvm-bill-num">{bill.billId}</div>
              <div className="bvm-bill-date">Date: {bill.date}</div>
              <span className={`bvm-status-chip bvm-status-${status.toLowerCase()}`}>{status}</span>
            </div>
          </div>

          <div className="bvm-divider" />

          {/* Client */}
          <div className="bvm-section">
            <span className="bvm-section-label">Billed To</span>
            <p className="bvm-client-name">{bill.client}</p>
          </div>

          <div className="bvm-divider" />

          {/* Products */}
          <table className="bvm-table">
            <thead>
              <tr><th>#</th><th>Product</th><th>Unit Price</th><th>Qty</th><th>Line Total</th></tr>
            </thead>
            <tbody>
              {bill.products.map((p, i) => (
                <tr key={i}>
                  <td className="bvm-idx">{i + 1}</td>
                  <td>🍦 {p.product}</td>
                  <td>₹{p.unitPrice.toFixed(2)}</td>
                  <td>{p.qty}</td>
                  <td><strong>₹{p.lineTotal.toFixed(2)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bvm-divider" />

          {/* Totals */}
          <div className="bvm-totals">
            <div className="bvm-totals-row">
              <span>Subtotal</span>
              <span>₹{bill.billTotal.toFixed(2)}</span>
            </div>
            <div className="bvm-totals-row bvm-bill-total">
              <span>Bill Total</span>
              <span>₹{bill.billTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment breakdown */}
          <div className={`bvm-payment-box bvm-payment-${status.toLowerCase()}`}>
            <div className="bvm-payment-row">
              <span>Amount Paid</span>
              <span className="bvm-paid">₹{amountPaid.toFixed(2)}</span>
            </div>
            <div className="bvm-payment-row">
              <span>Balance Due</span>
              <span className={balance > 0 ? 'bvm-due' : 'bvm-clear'}>₹{balance.toFixed(2)}</span>
            </div>

            <div className="bvm-progress-wrap">
              <div className="bvm-progress-bar">
                <div className={`bvm-progress-fill bvm-fill-${status.toLowerCase()}`} style={{ width: `${paidPct}%` }} />
              </div>
              <span className="bvm-progress-label">{paidPct}% paid</span>
            </div>

            {status === 'Settled' && <div className="bvm-settled-stamp">✅ PAID IN FULL</div>}
            {status === 'Unpaid'  && <div className="bvm-unpaid-note">⚠️ No payment received — please settle this bill.</div>}
            {status === 'Partial' && (
              <div className="bvm-partial-note">
                💳 Partial payment received. Remaining: <strong>₹{balance.toFixed(2)}</strong>
              </div>
            )}
          </div>

          {/* ── Payment History ── */}
          {bill.payments.length > 0 && (
            <>
              <div className="bvm-divider" />
              <div className="bvm-section">
                <span className="bvm-section-label">Payment History</span>
                <div className="bvm-ph-list">
                  {bill.payments.map((p, i) => (
                    <div key={i} className="bvm-ph-row">
                      <div className="bvm-ph-connector">
                        <div className="bvm-ph-dot" />
                        {i < bill.payments.length - 1 && <div className="bvm-ph-line" />}
                      </div>
                      <div className="bvm-ph-content">
                        <div className="bvm-ph-header">
                          <span className="bvm-ph-date">{p.date}</span>
                          <span className="bvm-ph-amt">₹{p.amount.toFixed(2)}</span>
                        </div>
                        {p.note && <div className="bvm-ph-note">{p.note}</div>}
                      </div>
                    </div>
                  ))}
                  <div className="bvm-ph-summary">
                    <span>Total Paid</span>
                    <span>₹{amountPaid.toFixed(2)} of ₹{bill.billTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Footer */}
          <div className="bvm-footer">
            <p>Thank you for your business! 🍦</p>
            <p>Good Luck · contact@goodluck.com · +91 98765 43210</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default BillViewModal;
