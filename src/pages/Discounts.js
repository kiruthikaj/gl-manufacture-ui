import React, { useState } from 'react';
import DiscountModal from '../components/DiscountModal';
import './PageCommon.css';
import './Discounts.css';

/* ── helpers ── */
const todayDate = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const parseISO  = (iso) => { const d = new Date(iso + 'T00:00:00'); d.setHours(0, 0, 0, 0); return d; };

const getStatus = (disc) => {
  const now = todayDate(), start = parseISO(disc.startDate), end = parseISO(disc.endDate);
  if (now < start) return 'Upcoming';
  if (now > end)   return 'Expired';
  return 'Active';
};

const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });

const durationDays = (s, e) => Math.round((parseISO(e) - parseISO(s)) / 86400000) + 1;
const daysLeft     = (endIso) => Math.round((parseISO(endIso) - todayDate()) / 86400000);
const effPct       = (buy, free) => ((free / (buy + free)) * 100).toFixed(1);

/* ── seed data — each offer contains multiple product lines ── */
const initialDiscounts = [
  {
    id: 'DISC-001', name: 'Valentine Season Deal',
    startDate: '2026-02-10', endDate: '2026-02-28',
    note: 'Valentine & end-of-month promotion',
    lines: [
      { product: 'Choco Bliss',      buyQty: 100, freeQty: 20 },
      { product: 'Strawberry Swirl', buyQty: 80,  freeQty: 15 },
    ],
  },
  {
    id: 'DISC-002', name: 'Spring Festival',
    startDate: '2026-03-15', endDate: '2026-04-15',
    note: 'Spring season launch offers',
    lines: [
      { product: 'Mango Tango', buyQty: 50, freeQty: 10 },
      { product: 'Lemon Zest',  buyQty: 40, freeQty: 8  },
    ],
  },
  {
    id: 'DISC-003', name: 'Summer Rush',
    startDate: '2026-04-01', endDate: '2026-06-30',
    note: 'Summer season flagship offers across top SKUs',
    lines: [
      { product: 'Caramel Crunch', buyQty: 150, freeQty: 25 },
      { product: 'Vanilla Dream',  buyQty: 200, freeQty: 30 },
      { product: 'Mint Chip',      buyQty: 60,  freeQty: 12 },
    ],
  },
  {
    id: 'DISC-004', name: 'New Year 2026 Special',
    startDate: '2026-01-01', endDate: '2026-01-31',
    note: 'New Year celebration offer',
    lines: [
      { product: 'Vanilla Dream', buyQty: 200, freeQty: 30 },
      { product: 'Choco Bliss',   buyQty: 100, freeQty: 15 },
    ],
  },
  {
    id: 'DISC-005', name: 'Christmas Bonanza 2025',
    startDate: '2025-12-20', endDate: '2026-01-05',
    note: 'Christmas & New Year combined offer',
    lines: [
      { product: 'Mint Chip',      buyQty: 60,  freeQty: 12 },
      { product: 'Caramel Crunch', buyQty: 100, freeQty: 15 },
    ],
  },
];

let nextDiscNum = 6;
const STATUS_FILTERS = ['All', 'Active', 'Upcoming', 'Expired'];
const SORT_ORDER     = { Active: 0, Upcoming: 1, Expired: 2 };

function Discounts() {
  const [discounts, setDiscounts]         = useState(initialDiscounts);
  const [search, setSearch]               = useState('');
  const [statusFilter, setFilter]         = useState('All');
  const [expanded, setExpanded]           = useState(null);
  const [openMenu, setOpenMenu]           = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showModal, setShowModal]         = useState(false);
  const [editDisc, setEditDisc]           = useState(null);
  const [toast, setToast]                 = useState(null);

  /* close kebab on outside click */
  React.useEffect(() => {
    if (!openMenu) return;
    const h = () => { setOpenMenu(null); setConfirmDelete(null); };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, [openMenu]);

  /* stats */
  const activeCount     = discounts.filter((d) => getStatus(d) === 'Active').length;
  const upcomingCount   = discounts.filter((d) => getStatus(d) === 'Upcoming').length;
  const expiredCount    = discounts.filter((d) => getStatus(d) === 'Expired').length;
  const productsOnOffer = new Set(
    discounts.filter((d) => getStatus(d) === 'Active').flatMap((d) => d.lines.map((l) => l.product))
  ).size;

  /* filter + sort */
  const filtered = discounts
    .filter((d) => {
      const q = search.toLowerCase();
      const matchSearch =
        d.name.toLowerCase().includes(q) ||
        (d.note || '').toLowerCase().includes(q) ||
        d.lines.some((l) => l.product.toLowerCase().includes(q));
      const matchStatus = statusFilter === 'All' || getStatus(d) === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => SORT_ORDER[getStatus(a)] - SORT_ORDER[getStatus(b)]);

  const showToast    = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3500); };
  const toggleExpand = (id) => setExpanded((prev) => (prev === id ? null : id));

  const handleSave = (data) => {
    if (editDisc) {
      setDiscounts((prev) => prev.map((d) => d.id === editDisc.id ? { ...d, ...data } : d));
      showToast(`✏️  "${data.name}" updated`);
    } else {
      const id = `DISC-${String(nextDiscNum++).padStart(3, '0')}`;
      setDiscounts((prev) => [{ id, ...data }, ...prev]);
      showToast(`✅ "${data.name}" created`);
    }
    setShowModal(false);
    setEditDisc(null);
  };

  const handleDelete = (id, name) => {
    setDiscounts((prev) => prev.filter((d) => d.id !== id));
    if (expanded === id) setExpanded(null);
    setOpenMenu(null);
    setConfirmDelete(null);
    showToast(`🗑️  "${name}" deleted`);
  };

  const openEdit = (disc) => { setEditDisc(disc); setShowModal(true); setOpenMenu(null); };
  const openNew  = () => { setEditDisc(null); setShowModal(true); };

  return (
    <div className="page">
      {toast && <div className="disc-toast">{toast}</div>}

      {showModal && (
        <DiscountModal
          discount={editDisc}
          onClose={() => { setShowModal(false); setEditDisc(null); }}
          onSave={handleSave}
        />
      )}

      {/* Summary strip */}
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{discounts.length}</span>
          <span className="summary-label">Total Offers</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#16a34a' }}>{activeCount}</span>
          <span className="summary-label">Active Now</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#2563eb' }}>{upcomingCount}</span>
          <span className="summary-label">Upcoming</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#94a3b8' }}>{expiredCount}</span>
          <span className="summary-label">Expired</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#7c3aed' }}>{productsOnOffer}</span>
          <span className="summary-label">Products on Offer</span>
        </div>
      </div>

      {/* Main card */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Discount Offers</h3>
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search by offer, product, or note..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {STATUS_FILTERS.map((f) => (
              <button key={f} className={`filter-tab ${statusFilter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <button className="btn-primary" onClick={openNew}>+ New Offer</button>
        </div>

        <table className="data-table disc-table">
          <thead>
            <tr>
              <th style={{ width: 36 }}></th>
              <th>Offer Name</th>
              <th>Products</th>
              <th>Valid From</th>
              <th>Valid Until</th>
              <th>Duration</th>
              <th>Status</th>
              <th style={{ width: 44 }}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((disc) => {
              const status     = getStatus(disc);
              const days       = durationDays(disc.startDate, disc.endDate);
              const left       = daysLeft(disc.endDate);
              const isExpanded = expanded === disc.id;

              return (
                <React.Fragment key={disc.id}>
                  <tr className={`disc-row disc-row-${status.toLowerCase()}`}>

                    {/* Expand toggle */}
                    <td>
                      <button
                        className={`disc-expand-btn${isExpanded ? ' open' : ''}`}
                        onClick={() => toggleExpand(disc.id)}
                        title="Show products"
                      >▸</button>
                    </td>

                    {/* Offer name */}
                    <td>
                      <div className="disc-name">{disc.name}</div>
                      {disc.note && <div className="disc-note">{disc.note}</div>}
                    </td>

                    {/* Products count */}
                    <td>
                      <span className="disc-prod-count">
                        {disc.lines.length} product{disc.lines.length !== 1 ? 's' : ''}
                      </span>
                      <div className="disc-prod-names">
                        {disc.lines.map((l) => l.product).join(' · ')}
                      </div>
                    </td>

                    <td className="disc-date">{formatDate(disc.startDate)}</td>
                    <td className="disc-date">{formatDate(disc.endDate)}</td>

                    {/* Duration */}
                    <td>
                      <span className="disc-duration">{days}d</span>
                      {status === 'Active' && left >= 0 && (
                        <div className={`disc-left${left <= 3 ? ' disc-left-urgent' : ''}`}>
                          {left === 0 ? 'Ends today' : `${left}d left`}
                        </div>
                      )}
                    </td>

                    {/* Status badge */}
                    <td>
                      <span className={`disc-badge disc-badge-${status.toLowerCase()}`}>{status}</span>
                    </td>

                    {/* Kebab */}
                    <td>
                      <div className="disc-kebab-wrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          className={`disc-kebab-btn${openMenu === disc.id ? ' active' : ''}`}
                          onClick={() => { setOpenMenu(openMenu === disc.id ? null : disc.id); setConfirmDelete(null); }}
                          title="Actions"
                        >&#8942;</button>

                        {openMenu === disc.id && (
                          <div className="disc-kebab-menu">
                            {confirmDelete === disc.id ? (
                              <div className="disc-kebab-confirm">
                                <span className="disc-kebab-confirm-text">Delete this offer?</span>
                                <div className="disc-kebab-confirm-btns">
                                  <button className="disc-kc-yes" onClick={() => handleDelete(disc.id, disc.name)}>Delete</button>
                                  <button className="disc-kc-no" onClick={() => { setConfirmDelete(null); setOpenMenu(null); }}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <button className="disc-kebab-item" onClick={() => openEdit(disc)}>
                                  <span className="disc-ki-icon">&#9998;</span> Edit Offer
                                </button>
                                <div className="disc-kebab-divider" />
                                <button className="disc-kebab-item disc-kebab-danger" onClick={() => setConfirmDelete(disc.id)}>
                                  <span className="disc-ki-icon">&#128465;</span> Delete Offer
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded product lines */}
                  {isExpanded && (
                    <tr className="disc-expanded-row">
                      <td colSpan={8}>
                        <div className="disc-expanded-content">
                          <div className="disc-exp-label">Products in this offer</div>
                          <table className="disc-lines-table">
                            <thead>
                              <tr>
                                <th>Product</th>
                                <th>Buy Qty</th>
                                <th>Free Qty</th>
                                <th>Total Received</th>
                                <th>Effective Discount</th>
                              </tr>
                            </thead>
                            <tbody>
                              {disc.lines.map((line, i) => {
                                const pct = effPct(line.buyQty, line.freeQty);
                                return (
                                  <tr key={i}>
                                    <td><strong>🍦 {line.product}</strong></td>
                                    <td>{line.buyQty} pcs</td>
                                    <td className="disc-exp-free">+{line.freeQty} pcs free</td>
                                    <td>{line.buyQty + line.freeQty} pcs</td>
                                    <td><span className="disc-pct-badge">{pct}% off</span></td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="empty-row">No discount offers found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Active banner */}
      {activeCount > 0 && statusFilter === 'All' && !search && (
        <div className="disc-alert disc-alert-active">
          <span className="disc-alert-icon">🏷️</span>
          <div>
            <strong>{activeCount} offer{activeCount !== 1 ? 's' : ''} active now</strong>
            {' — '}
            {discounts
              .filter((d) => getStatus(d) === 'Active')
              .map((d) => `${d.name} (${d.lines.length} products)`)
              .join('  ·  ')}
          </div>
        </div>
      )}

      {/* Upcoming banner */}
      {upcomingCount > 0 && statusFilter === 'All' && !search && (
        <div className="disc-alert disc-alert-upcoming">
          <span className="disc-alert-icon">📅</span>
          <div>
            <strong>{upcomingCount} offer{upcomingCount !== 1 ? 's' : ''} upcoming</strong>
            {' — '}
            {discounts
              .filter((d) => getStatus(d) === 'Upcoming')
              .map((d) => `${d.name} from ${formatDate(d.startDate)}`)
              .join('  ·  ')}
          </div>
        </div>
      )}
    </div>
  );
}

export default Discounts;
