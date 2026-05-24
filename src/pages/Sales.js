import React, { useState } from 'react';
import SaleModal from '../components/SaleModal';
import BillViewModal from '../components/BillViewModal';
import PaymentModal from '../components/PaymentModal';
import './PageCommon.css';
import './Sales.css';

/* ── helpers ── */
export const getAmountPaid = (bill) =>
  bill.payments.reduce((s, p) => s + p.amount, 0);

export const getPaymentStatus = (bill) => {
  const paid = getAmountPaid(bill);
  if (paid >= bill.billTotal) return 'Settled';
  if (paid > 0)               return 'Partial';
  return 'Unpaid';
};

const formatDate = (isoDate) => {
  const dt = new Date(isoDate + 'T00:00:00');
  return dt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
};

/* ── initial data ── */
const initialBills = [
  {
    billId: 'BILL-001', date: 'Feb 21, 2026', client: 'Sweet Tooth Cafe',
    products: [
      { product: 'Vanilla Dream', qty: 50,  unitPrice: 3.00, lineTotal: 150 },
      { product: 'Choco Bliss',   qty: 100, unitPrice: 3.00, lineTotal: 300 },
    ],
    billTotal: 450,
    payments: [
      { date: 'Feb 21, 2026', amount: 450, note: 'Full payment — Cash' },
    ],
  },
  {
    billId: 'BILL-002', date: 'Feb 21, 2026', client: 'Frosty Corner',
    products: [
      { product: 'Choco Bliss', qty: 30, unitPrice: 3.00, lineTotal: 90 },
    ],
    billTotal: 90,
    payments: [],
  },
  {
    billId: 'BILL-003', date: 'Feb 20, 2026', client: 'The Ice House',
    products: [
      { product: 'Strawberry Swirl', qty: 80, unitPrice: 3.00, lineTotal: 240 },
      { product: 'Vanilla Dream',    qty: 40, unitPrice: 3.00, lineTotal: 120 },
      { product: 'Mint Chip',        qty: 10, unitPrice: 8.00, lineTotal: 80  },
    ],
    billTotal: 440,
    payments: [
      { date: 'Feb 20, 2026', amount: 150, note: 'Advance payment — UPI' },
      { date: 'Feb 22, 2026', amount: 50,  note: 'Partial settlement — Cash' },
    ],
  },
  {
    billId: 'BILL-004', date: 'Feb 20, 2026', client: 'Chill & Grill',
    products: [
      { product: 'Mango Tango', qty: 45, unitPrice: 3.00, lineTotal: 135 },
    ],
    billTotal: 135,
    payments: [
      { date: 'Feb 20, 2026', amount: 135, note: 'Full payment — Bank Transfer' },
    ],
  },
  {
    billId: 'BILL-005', date: 'Feb 19, 2026', client: 'Sundae Funday',
    products: [
      { product: 'Mint Chip',      qty: 20, unitPrice: 8.00, lineTotal: 160 },
      { product: 'Caramel Crunch', qty: 30, unitPrice: 2.50, lineTotal: 75  },
    ],
    billTotal: 235,
    payments: [],
  },
  {
    billId: 'BILL-006', date: 'Feb 18, 2026', client: 'Polar Express Cafe',
    products: [
      { product: 'Vanilla Dream',  qty: 60, unitPrice: 3.00, lineTotal: 180 },
      { product: 'Caramel Crunch', qty: 40, unitPrice: 2.50, lineTotal: 100 },
    ],
    billTotal: 280,
    payments: [
      { date: 'Feb 18, 2026', amount: 100, note: 'Advance — Cash' },
      { date: 'Feb 20, 2026', amount: 50,  note: 'Partial — UPI' },
    ],
  },
  {
    billId: 'BILL-007', date: 'Feb 17, 2026', client: 'Arctic Bites',
    products: [
      { product: 'Lemon Zest', qty: 25, unitPrice: 8.00, lineTotal: 200 },
    ],
    billTotal: 200,
    payments: [
      { date: 'Feb 17, 2026', amount: 200, note: 'Full payment — Cash' },
    ],
  },
];

let nextBillNum = 8;
const STATUS_FILTERS = ['All', 'Settled', 'Partial', 'Unpaid'];

function Sales() {
  const [bills, setBills]             = useState(initialBills);
  const [expanded, setExpanded]       = useState(null);
  const [viewBill, setViewBill]       = useState(null);
  const [payBill, setPayBill]         = useState(null);
  const [showNewSale, setShowNewSale] = useState(false);
  const [search, setSearch]           = useState('');
  const [statusFilter, setFilter]     = useState('All');
  const [openMenu, setOpenMenu]       = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [toast, setToast]             = useState(null);

  /* Close kebab menu on outside click */
  React.useEffect(() => {
    if (!openMenu) return;
    const handler = () => { setOpenMenu(null); setConfirmDelete(null); };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [openMenu]);

  /* ── derived stats ── */
  const totalBilled    = bills.reduce((s, b) => s + b.billTotal, 0);
  const totalCollected = bills.reduce((s, b) => s + getAmountPaid(b), 0);
  const totalPending   = totalBilled - totalCollected;
  const unpaidCount    = bills.filter((b) => getPaymentStatus(b) === 'Unpaid').length;
  const partialCount   = bills.filter((b) => getPaymentStatus(b) === 'Partial').length;

  /* ── filter ── */
  const filtered = bills.filter((b) => {
    const q = search.toLowerCase();
    const matchSearch =
      b.client.toLowerCase().includes(q) ||
      b.billId.toLowerCase().includes(q) ||
      b.products.some((p) => p.product.toLowerCase().includes(q));
    const matchStatus = statusFilter === 'All' || getPaymentStatus(b) === statusFilter;
    return matchSearch && matchStatus;
  });

  /* ── handlers ── */
  const handleSaveNew = ({ date, client, lines, total, initialPayment }) => {
    const billId = `BILL-${String(nextBillNum++).padStart(3, '0')}`;
    const newBill = {
      billId,
      date: formatDate(date),
      client,
      products: lines.map((l) => ({
        product: l.product, qty: l.qty,
        unitPrice: l.price, lineTotal: +(l.price * l.qty).toFixed(2),
      })),
      billTotal: +total.toFixed(2),
      payments: initialPayment
        ? [{ date: formatDate(initialPayment.date), amount: +initialPayment.amount.toFixed(2), mode: initialPayment.mode || 'Cash', note: initialPayment.note || 'Initial payment' }]
        : [],
    };
    setBills((prev) => [newBill, ...prev]);
    const paidLabel = initialPayment ? ` · ₹${initialPayment.amount.toFixed(2)} paid` : ' · Unpaid';
    showToast(`✅ ${billId} created — ${lines.length} item${lines.length > 1 ? 's' : ''} · ₹${total.toFixed(2)}${paidLabel}`);
  };

  const handleRecordPayment = (billId, { amount, date, mode, note }) => {
    setBills((prev) =>
      prev.map((b) => {
        if (b.billId !== billId) return b;
        return { ...b, payments: [...b.payments, { date, amount: +amount.toFixed(2), mode: mode || 'Cash', note }] };
      })
    );
    showToast(`💳 ₹${amount.toFixed(2)} recorded for ${billId} on ${date}`);
  };

  const handleDeleteBill = (billId) => {
    setBills((prev) => prev.filter((b) => b.billId !== billId));
    setConfirmDelete(null);
    if (expanded === billId) setExpanded(null);
    showToast(`🗑️ ${billId} deleted`);
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const toggleExpand = (billId) =>
    setExpanded((prev) => (prev === billId ? null : billId));

  return (
    <div className="page">
      {toast && <div className="sales-toast">{toast}</div>}

      {showNewSale && (
        <SaleModal onClose={() => setShowNewSale(false)} onSave={handleSaveNew} />
      )}
      {viewBill && (
        <BillViewModal bill={viewBill} onClose={() => setViewBill(null)} />
      )}
      {payBill && (
        <PaymentModal
          bill={payBill}
          onClose={() => setPayBill(null)}
          onSave={(data) => { handleRecordPayment(payBill.billId, data); setPayBill(null); }}
        />
      )}

      {/* Summary strip */}
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{bills.length}</span>
          <span className="summary-label">Total Bills</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#34d399' }}>₹{totalCollected.toLocaleString('en-IN')}</span>
          <span className="summary-label">Collected</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#f87171' }}>₹{totalPending.toLocaleString('en-IN')}</span>
          <span className="summary-label">Outstanding</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#fbbf24' }}>{unpaidCount + partialCount}</span>
          <span className="summary-label">Pending / Partial</span>
        </div>
        <div className="summary-item">
          <span className="summary-value">₹{totalBilled.toLocaleString('en-IN')}</span>
          <span className="summary-label">Total Billed</span>
        </div>
      </div>

      {/* Bills table */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Sales Bills</h3>
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search bill, client, product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {STATUS_FILTERS.map((f) => (
              <button key={f} className={`filter-tab ${statusFilter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <button className="btn-primary" onClick={() => setShowNewSale(true)}>+ New Sale</button>
        </div>

        <table className="data-table bills-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}></th>
              <th>Bill ID</th>
              <th>Date</th>
              <th>Client</th>
              <th>Items</th>
              <th>Bill Total</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((bill) => {
              const amountPaid = getAmountPaid(bill);
              const status     = getPaymentStatus(bill);
              const balance    = +(bill.billTotal - amountPaid).toFixed(2);
              const paidPct    = Math.round((amountPaid / bill.billTotal) * 100);
              const isExpanded = expanded === bill.billId;

              return (
                <React.Fragment key={bill.billId}>
                  <tr className={`bill-row status-${status.toLowerCase()}`}>
                    <td>
                      <button className={`expand-btn ${isExpanded ? 'open' : ''}`} onClick={() => toggleExpand(bill.billId)} title="Expand">▸</button>
                    </td>
                    <td className="mono bill-id">{bill.billId}</td>
                    <td>{bill.date}</td>
                    <td><strong>{bill.client}</strong></td>
                    <td><span className="items-badge">{bill.products.length} item{bill.products.length > 1 ? 's' : ''}</span></td>
                    <td><strong>₹{bill.billTotal.toFixed(2)}</strong></td>
                    <td>
                      <div className="paid-cell">
                        <span className="paid-amt">₹{amountPaid.toFixed(2)}</span>
                        <div className="paid-bar"><div className="paid-bar-fill" style={{ width: `${paidPct}%` }} /></div>
                      </div>
                    </td>
                    <td>
                      <span className={`balance-amt ${balance > 0 ? 'balance-due' : 'balance-clear'}`}>₹{balance.toFixed(2)}</span>
                    </td>
                    <td>
                      <span className={`status-badge-${status.toLowerCase()}`}>{status}</span>
                    </td>
                    <td>
                      <div className="kebab-wrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          className={`kebab-btn${openMenu === bill.billId ? ' active' : ''}`}
                          onClick={() => { setOpenMenu(openMenu === bill.billId ? null : bill.billId); setConfirmDelete(null); }}
                          title="Actions"
                        >
                          &#8942;
                        </button>
                        {openMenu === bill.billId && (
                          <div className="kebab-menu">
                            {confirmDelete === bill.billId ? (
                              <div className="kebab-confirm">
                                <span className="kebab-confirm-text">Delete this bill?</span>
                                <div className="kebab-confirm-btns">
                                  <button className="kebab-confirm-yes" onClick={() => handleDeleteBill(bill.billId)}>Delete</button>
                                  <button className="kebab-confirm-no" onClick={() => { setConfirmDelete(null); setOpenMenu(null); }}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <button className="kebab-item" onClick={() => { setViewBill(bill); setOpenMenu(null); }}>
                                  <span className="ki-icon">&#128065;</span> View Bill
                                </button>
                                {status !== 'Settled' && (
                                  <button className="kebab-item" onClick={() => { setPayBill(bill); setOpenMenu(null); }}>
                                    <span className="ki-icon">&#128179;</span> Record Payment
                                  </button>
                                )}
                                <div className="kebab-divider" />
                                <button className="kebab-item kebab-item-danger" onClick={() => setConfirmDelete(bill.billId)}>
                                  <span className="ki-icon">&#128465;</span> Delete Bill
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="expanded-row">
                      <td colSpan={10}>
                        <div className="expanded-products">
                          {/* Products */}
                          <div style={{ flex: 1 }}>
                            <table className="product-lines-table">
                              <thead>
                                <tr>
                                  <th>Product</th>
                                  <th>Unit Price</th>
                                  <th>Qty</th>
                                  <th>Line Total</th>
                                  <th>Share</th>
                                </tr>
                              </thead>
                              <tbody>
                                {bill.products.map((p, i) => (
                                  <tr key={i}>
                                    <td>🍦 {p.product}</td>
                                    <td>₹{p.unitPrice.toFixed(2)}</td>
                                    <td>{p.qty}</td>
                                    <td><strong>₹{p.lineTotal.toFixed(2)}</strong></td>
                                    <td>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <div className="mini-bar-bg" style={{ flex: 1 }}>
                                          <div className="mini-bar-fill" style={{ width: `${Math.round((p.lineTotal / bill.billTotal) * 100)}%` }} />
                                        </div>
                                        <span style={{ fontSize: '0.74rem', color: '#aaa' }}>{Math.round((p.lineTotal / bill.billTotal) * 100)}%</span>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot>
                                <tr>
                                  <td colSpan={3} style={{ textAlign: 'right', fontWeight: 600, padding: '10px 12px', color: '#888' }}>Bill Total</td>
                                  <td style={{ fontWeight: 700, padding: '10px 12px', color: '#1a1a2e' }}>₹{bill.billTotal.toFixed(2)}</td>
                                  <td></td>
                                </tr>
                              </tfoot>
                            </table>

                            {/* Payment history */}
                            {bill.payments.length > 0 && (
                              <div className="payment-history">
                                <div className="ph-title">Payment History</div>
                                {bill.payments.map((p, i) => (
                                  <div key={i} className="ph-row">
                                    <div className="ph-dot" />
                                    <div className="ph-date">{p.date}</div>
                                    <div className="ph-amount">₹{p.amount.toFixed(2)}</div>
                                    {p.mode && <span className="ph-mode">{p.mode}</span>}
                                    <div className="ph-note">{p.note}</div>
                                  </div>
                                ))}
                                <div className="ph-total-row">
                                  <span>Total Paid</span>
                                  <span>₹{getAmountPaid(bill).toFixed(2)} / ₹{bill.billTotal.toFixed(2)}</span>
                                </div>
                              </div>
                            )}
                            {bill.payments.length === 0 && (
                              <div className="payment-history ph-empty">No payments recorded yet.</div>
                            )}
                          </div>

                          {/* Payment summary panel */}
                          <div className="expanded-payment-summary">
                            <div className="eps-row">
                              <span>Bill Total</span><span>₹{bill.billTotal.toFixed(2)}</span>
                            </div>
                            <div className="eps-row eps-paid">
                              <span>Amount Paid</span><span>₹{getAmountPaid(bill).toFixed(2)}</span>
                            </div>
                            <div className={`eps-row eps-balance ${balance > 0 ? 'eps-due' : 'eps-clear'}`}>
                              <span>Balance Due</span><span>₹{balance.toFixed(2)}</span>
                            </div>
                            <div style={{ marginTop: 8 }}>
                              <div style={{ height: 6, background: '#e0e0e0', borderRadius: 999, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${paidPct}%`, background: balance > 0 ? '#f59e0b' : '#34d399', borderRadius: 999 }} />
                              </div>
                              <span style={{ fontSize: '0.74rem', color: '#aaa', marginTop: 4, display: 'block' }}>{paidPct}% paid</span>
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
              <tr><td colSpan={10} className="empty-row">No bills found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {(unpaidCount > 0 || partialCount > 0) && statusFilter === 'All' && !search && (
        <div className="sales-alert">
          <span>⚠️</span>
          <span>
            <strong>{unpaidCount} unpaid</strong> and <strong>{partialCount} partially paid</strong> bill{unpaidCount + partialCount > 1 ? 's' : ''} — outstanding: <strong>₹{totalPending.toLocaleString('en-IN')}</strong>
          </span>
        </div>
      )}
    </div>
  );
}

export default Sales;
