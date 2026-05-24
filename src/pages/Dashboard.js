import React, { useState } from 'react';
import DashSalesAnalytics from './DashSalesAnalytics';
import DashClientBalances from './DashClientBalances';
import DashStockView from './DashStockView';
import DashRawMaterialsView from './DashRawMaterialsView';
import './Dashboard.css';

const tabs = [
  { id: 'sales',    label: 'Sales Analytics',   icon: '📈' },
  { id: 'balances', label: 'Client Balances',    icon: '💳' },
  { id: 'stock',    label: 'Stock View',         icon: '📦' },
  { id: 'raw',      label: 'Raw Materials View', icon: '🥛' },
];

function Dashboard() {
  const [activeTab, setActiveTab] = useState('sales');

  return (
    <div className="dashboard">
      <div className="dash-tab-bar">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`dash-tab ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            <span className="dash-tab-icon">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="dash-tab-content">
        {activeTab === 'sales'    && <DashSalesAnalytics />}
        {activeTab === 'balances' && <DashClientBalances />}
        {activeTab === 'stock'    && <DashStockView />}
        {activeTab === 'raw'      && <DashRawMaterialsView />}
      </div>
    </div>
  );
}

export default Dashboard;
