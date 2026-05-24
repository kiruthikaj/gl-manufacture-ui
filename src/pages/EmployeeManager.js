import React, { useState } from 'react';
import './PageCommon.css';
import './EmployeeManager.css';

const today = new Date().toISOString().slice(0, 10);
const currentMonth = today.slice(0, 7);

const initialEmployees = [
  { id: 'EMP-001', name: 'Rajesh Kumar',  role: 'Production Worker', phone: '+91 98765 11001', dailyWage: 550, status: 'Active' },
  { id: 'EMP-002', name: 'Sunita Devi',   role: 'Packaging Staff',   phone: '+91 98765 11002', dailyWage: 500, status: 'Active' },
  { id: 'EMP-003', name: 'Mohan Lal',     role: 'Machine Operator',  phone: '+91 98765 11003', dailyWage: 650, status: 'Active' },
  { id: 'EMP-004', name: 'Priya Sharma',  role: 'Quality Check',     phone: '+91 98765 11004', dailyWage: 600, status: 'Active' },
  { id: 'EMP-005', name: 'Arun Singh',    role: 'Store Keeper',      phone: '+91 98765 11005', dailyWage: 550, status: 'Active' },
  { id: 'EMP-006', name: 'Kavitha R.',    role: 'Production Worker', phone: '+91 98765 11006', dailyWage: 500, status: 'Active' },
  { id: 'EMP-007', name: 'Deepak Verma',  role: 'Delivery Staff',    phone: '+91 98765 11007', dailyWage: 500, status: 'Inactive' },
];

// Seed attendance for March 2026 (days 1–28, 6 active employees)
function generateSeedAttendance() {
  const patterns = {
    'EMP-001': ['Present','Present','Present','Present','Present','Absent','Present','Present','Present','Half','Present','Present','Present','Present','Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Half','Present','Present'],
    'EMP-002': ['Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Present','Present','Half','Present','Present','Present','Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present'],
    'EMP-003': ['Present','Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Present','Present','Present','Present','Half','Present','Present','Present','Present','Present','Absent','Present','Present','Present'],
    'EMP-004': ['Present','Absent','Present','Present','Present','Present','Present','Present','Half','Present','Present','Present','Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Half','Present','Present','Present','Present'],
    'EMP-005': ['Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Present','Present','Absent','Present'],
    'EMP-006': ['Present','Present','Present','Present','Present','Present','Half','Present','Present','Present','Present','Present','Absent','Present','Present','Present','Present','Present','Present','Present','Half','Present','Present','Present','Present','Present','Present','Present'],
  };
  const records = [];
  Object.entries(patterns).forEach(([empId, days]) => {
    days.forEach((status, idx) => {
      records.push({ empId, date: `2026-03-${String(idx + 1).padStart(2, '0')}`, status });
    });
  });
  return records;
}

const initialWagePayments = [
  { id: 'WP-001', empId: 'EMP-001', amount: 5500, date: '2026-03-15', note: 'Advance payment',  month: '2026-03' },
  { id: 'WP-002', empId: 'EMP-002', amount: 4000, date: '2026-03-15', note: 'Partial payment',  month: '2026-03' },
  { id: 'WP-003', empId: 'EMP-003', amount: 6500, date: '2026-03-15', note: 'Advance',           month: '2026-03' },
  { id: 'WP-004', empId: 'EMP-004', amount: 5000, date: '2026-03-10', note: 'Partial payment',  month: '2026-03' },
];

function EmployeeManager() {
  const [tab, setTab] = useState('attendance');
  const [employees]       = useState(initialEmployees);
  const [attendance, setAttendance]         = useState(generateSeedAttendance);
  const [wagePayments, setWagePayments]     = useState(initialWagePayments);

  const [attDate,    setAttDate]    = useState(today);
  const [wageMonth,  setWageMonth]  = useState(currentMonth);
  const [payingEmp,  setPayingEmp]  = useState(null);
  const [payAmount,  setPayAmount]  = useState('');
  const [payNote,    setPayNote]    = useState('');
  const [toast,      setToast]      = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  /* ── Attendance helpers ── */
  const getAtt = (empId, date) => attendance.find(a => a.empId === empId && a.date === date);

  const markAtt = (empId, date, status) => {
    setAttendance(prev => {
      const idx = prev.findIndex(a => a.empId === empId && a.date === date);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], status };
        return next;
      }
      return [...prev, { empId, date, status }];
    });
  };

  const activeEmps = employees.filter(e => e.status === 'Active');

  const countForDate = (status) => activeEmps.filter(e => getAtt(e.id, attDate)?.status === status).length;
  const presentToday = countForDate('Present');
  const absentToday  = countForDate('Absent');
  const halfToday    = countForDate('Half');
  const notMarked    = activeEmps.length - presentToday - absentToday - halfToday;

  /* ── Wages helpers ── */
  const getMonthRecs  = (empId) => attendance.filter(a => a.empId === empId && a.date.startsWith(wageMonth));
  const getMonthPaid  = (empId) => wagePayments.filter(p => p.empId === empId && p.month === wageMonth).reduce((s, p) => s + p.amount, 0);

  const calcEarned = (emp) => {
    const recs = getMonthRecs(emp.id);
    const present = recs.filter(r => r.status === 'Present').length;
    const half    = recs.filter(r => r.status === 'Half').length;
    return present * emp.dailyWage + half * emp.dailyWage * 0.5;
  };

  const totalEarned      = activeEmps.reduce((s, e) => s + calcEarned(e), 0);
  const totalPaid        = activeEmps.reduce((s, e) => s + getMonthPaid(e.id), 0);
  const totalOutstanding = totalEarned - totalPaid;

  const confirmPayment = (emp) => {
    const amt = parseFloat(payAmount);
    if (!amt || amt <= 0) return;
    const newPay = {
      id: `WP-${Date.now()}`,
      empId: emp.id,
      amount: amt,
      date: today,
      note: payNote || 'Wage payment',
      month: wageMonth,
    };
    setWagePayments(prev => [...prev, newPay]);
    setPayingEmp(null);
    setPayAmount('');
    setPayNote('');
    showToast(`₹${amt.toLocaleString('en-IN')} paid to ${emp.name}`);
  };

  /* ── Render ── */
  return (
    <div className="page">

      {/* Toast */}
      {toast && <div className="em-toast">{toast}</div>}

      {/* Summary strip */}
      <div className="page-summary-strip">
        <div className="summary-item">
          <span className="summary-value">{activeEmps.length}</span>
          <span className="summary-label">Active Employees</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#34d399' }}>{presentToday}</span>
          <span className="summary-label">Present Today</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#f87171' }}>{absentToday}</span>
          <span className="summary-label">Absent Today</span>
        </div>
        <div className="summary-item">
          <span className="summary-value" style={{ color: '#f87171' }}>
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </span>
          <span className="summary-label">Outstanding Wages ({wageMonth})</span>
        </div>
      </div>

      <div className="card">
        {/* Tab bar */}
        <div className="filter-tabs em-tabs">
          <button className={`filter-tab ${tab === 'attendance' ? 'active' : ''}`} onClick={() => setTab('attendance')}>📅 Attendance</button>
          <button className={`filter-tab ${tab === 'wages'      ? 'active' : ''}`} onClick={() => setTab('wages')}>💵 Wages</button>
          <button className={`filter-tab ${tab === 'employees'  ? 'active' : ''}`} onClick={() => setTab('employees')}>👷 Employees</button>
        </div>

        {/* ═══ ATTENDANCE TAB ═══ */}
        {tab === 'attendance' && (
          <>
            <div className="card-header">
              <h3 className="card-title">
                {new Date(attDate + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </h3>
              <input
                type="date"
                value={attDate}
                max={today}
                onChange={e => setAttDate(e.target.value)}
                className="em-date-input"
              />
              <div className="em-att-legend">
                <span className="em-chip em-chip-present">Present: {presentToday}</span>
                <span className="em-chip em-chip-absent">Absent: {absentToday}</span>
                <span className="em-chip em-chip-half">Half Day: {halfToday}</span>
                {notMarked > 0 && <span className="em-chip em-chip-none">Not Marked: {notMarked}</span>}
              </div>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Role</th>
                  <th>Daily Wage</th>
                  <th>Status</th>
                  <th>Mark Attendance</th>
                </tr>
              </thead>
              <tbody>
                {activeEmps.map(emp => {
                  const rec    = getAtt(emp.id, attDate);
                  const status = rec?.status || null;
                  return (
                    <tr key={emp.id}>
                      <td>
                        <div className="em-emp-cell">
                          <span className="em-avatar">{emp.name.charAt(0)}</span>
                          <div>
                            <div style={{ fontWeight: 600 }}>{emp.name}</div>
                            <div className="mono">{emp.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>{emp.role}</td>
                      <td>₹{emp.dailyWage}/day</td>
                      <td>
                        {status === 'Present' && <span className="badge badge-completed">Present</span>}
                        {status === 'Absent'  && <span className="badge badge-cancelled">Absent</span>}
                        {status === 'Half'    && <span className="badge badge-pending">Half Day</span>}
                        {!status             && <span className="badge em-badge-none">Not Marked</span>}
                      </td>
                      <td>
                        <div className="em-mark-btns">
                          <button className={`em-mark-btn em-mark-present ${status === 'Present' ? 'em-mark-active-present' : ''}`} onClick={() => markAtt(emp.id, attDate, 'Present')}>✓ Present</button>
                          <button className={`em-mark-btn em-mark-half    ${status === 'Half'    ? 'em-mark-active-half'    : ''}`} onClick={() => markAtt(emp.id, attDate, 'Half')}>½ Half</button>
                          <button className={`em-mark-btn em-mark-absent  ${status === 'Absent'  ? 'em-mark-active-absent'  : ''}`} onClick={() => markAtt(emp.id, attDate, 'Absent')}>✗ Absent</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </>
        )}

        {/* ═══ WAGES TAB ═══ */}
        {tab === 'wages' && (
          <>
            <div className="card-header">
              <h3 className="card-title">Monthly Wages</h3>
              <input
                type="month"
                value={wageMonth}
                max={currentMonth}
                onChange={e => setWageMonth(e.target.value)}
                className="em-date-input"
              />
              <div className="em-wage-meta">
                <span>Earned: <strong>₹{totalEarned.toLocaleString('en-IN')}</strong></span>
                <span>Paid: <strong style={{ color: '#34d399' }}>₹{totalPaid.toLocaleString('en-IN')}</strong></span>
                <span>Outstanding: <strong style={{ color: '#f87171' }}>₹{totalOutstanding.toLocaleString('en-IN')}</strong></span>
              </div>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Daily Wage</th>
                  <th>Present</th>
                  <th>Half Days</th>
                  <th>Absent</th>
                  <th>Earned</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeEmps.map(emp => {
                  const recs    = getMonthRecs(emp.id);
                  const present = recs.filter(r => r.status === 'Present').length;
                  const half    = recs.filter(r => r.status === 'Half').length;
                  const absent  = recs.filter(r => r.status === 'Absent').length;
                  const earned  = calcEarned(emp);
                  const paid    = getMonthPaid(emp.id);
                  const balance = earned - paid;

                  return (
                    <React.Fragment key={emp.id}>
                      <tr>
                        <td>
                          <div className="em-emp-cell">
                            <span className="em-avatar">{emp.name.charAt(0)}</span>
                            <div>
                              <div style={{ fontWeight: 600 }}>{emp.name}</div>
                              <div style={{ fontSize: '0.75rem', color: '#aaa' }}>{emp.role}</div>
                            </div>
                          </div>
                        </td>
                        <td>₹{emp.dailyWage}</td>
                        <td><span style={{ color: '#34d399', fontWeight: 600 }}>{present}</span></td>
                        <td><span style={{ color: '#fbbf24', fontWeight: 600 }}>{half}</span></td>
                        <td><span style={{ color: '#f87171', fontWeight: 600 }}>{absent}</span></td>
                        <td><strong>₹{earned.toLocaleString('en-IN')}</strong></td>
                        <td style={{ color: '#34d399' }}>₹{paid.toLocaleString('en-IN')}</td>
                        <td>
                          {balance > 0 && <span style={{ color: '#f87171', fontWeight: 600 }}>₹{balance.toLocaleString('en-IN')} Due</span>}
                          {balance === 0 && <span style={{ color: '#34d399', fontWeight: 600 }}>Settled</span>}
                          {balance < 0  && <span style={{ color: '#a78bfa', fontWeight: 600 }}>₹{Math.abs(balance).toLocaleString('en-IN')} Advance</span>}
                        </td>
                        <td>
                          {balance > 0
                            ? <button className="btn-primary em-pay-btn" onClick={() => { setPayingEmp(emp.id); setPayAmount(String(balance)); setPayNote(''); }}>Pay</button>
                            : <span className="badge badge-completed">Settled</span>
                          }
                        </td>
                      </tr>

                      {payingEmp === emp.id && (
                        <tr className="em-pay-expand-row">
                          <td colSpan="9">
                            <div className="em-pay-form">
                              <span className="em-pay-label">Record payment for <strong>{emp.name}</strong></span>
                              <input
                                type="number"
                                value={payAmount}
                                min="1"
                                onChange={e => setPayAmount(e.target.value)}
                                placeholder="Amount (₹)"
                                className="em-pay-input"
                              />
                              <input
                                type="text"
                                value={payNote}
                                onChange={e => setPayNote(e.target.value)}
                                placeholder="Note (optional)"
                                className="em-pay-input em-pay-note"
                              />
                              <button className="btn-primary em-pay-btn" onClick={() => confirmPayment(emp)}>✓ Confirm</button>
                              <button className="btn-link" onClick={() => setPayingEmp(null)}>Cancel</button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </>
        )}

        {/* ═══ EMPLOYEES TAB ═══ */}
        {tab === 'employees' && (
          <>
            <div className="card-header">
              <h3 className="card-title">Employees</h3>
              <button className="btn-primary">+ Add Employee</button>
            </div>

            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Daily Wage</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td className="mono">{emp.id}</td>
                    <td>
                      <div className="em-emp-cell">
                        <span className="em-avatar">{emp.name.charAt(0)}</span>
                        <strong>{emp.name}</strong>
                      </div>
                    </td>
                    <td>{emp.role}</td>
                    <td>{emp.phone}</td>
                    <td>₹{emp.dailyWage}/day</td>
                    <td>
                      <span className={`badge ${emp.status === 'Active' ? 'badge-completed' : 'badge-cancelled'}`}>
                        {emp.status}
                      </span>
                    </td>
                    <td>
                      <button className="btn-link">Edit</button>
                      <button className="btn-link" style={{ color: '#f87171' }}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </div>
  );
}

export default EmployeeManager;
