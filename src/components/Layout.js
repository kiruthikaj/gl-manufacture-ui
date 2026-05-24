import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Dashboard from '../pages/Dashboard';
import Sales from '../pages/Sales';
import Discounts from '../pages/Discounts';
import StockManagement from '../pages/StockManagement';
import RawMaterials from '../pages/RawMaterials';
import ClientManager from '../pages/ClientManager';
import EmployeeManager from '../pages/EmployeeManager';
import SupplierManager from '../pages/SupplierManager';
import Purchases from '../pages/Purchases';
import './Layout.css';

const pageComponents = {
  dashboard:       Dashboard,
  sales:           Sales,
  discounts:       Discounts,
  stock:           StockManagement,
  'raw-materials': RawMaterials,
  clients:         ClientManager,
  employees:       EmployeeManager,
  suppliers:       SupplierManager,
  purchases:       Purchases,
};

function Layout({ user, onLogout }) {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const ActivePage = pageComponents[activeMenu] || Dashboard;

  return (
    <div className="layout">
      <Sidebar
        activeMenu={activeMenu}
        onMenuSelect={setActiveMenu}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <div className="main-area">
        <Topbar activeMenu={activeMenu} user={user} onLogout={onLogout} />
        <main className="page-content">
          <ActivePage />
        </main>
      </div>
    </div>
  );
}

export default Layout;
