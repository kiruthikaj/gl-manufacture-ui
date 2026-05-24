import React from 'react';
import './Sidebar.css';

const menuItems = [
  { id: 'dashboard',        label: 'Dashboard',             icon: '📊' },
  { id: 'sales',            label: 'Sales',                 icon: '💰' },
  { id: 'discounts',        label: 'Discounts',             icon: '🏷️' },
  { id: 'stock',            label: 'Stock Management',      icon: '📦' },
  { id: 'raw-materials',    label: 'Raw Materials Manager', icon: '🥛' },
  { id: 'clients',          label: 'Client Manager',        icon: '👥' },
  { id: 'employees',        label: 'Employee Manager',      icon: '👷' },
  { id: 'suppliers',        label: 'Supplier Manager',      icon: '🚚' },
  { id: 'purchases',        label: 'Purchases',             icon: '🛒' },
];

function Sidebar({ activeMenu, onMenuSelect, collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-brand">
        <span className="brand-icon">🎪</span>
        {!collapsed && (
          <div className="brand-text">
            <span className="brand-name">Good Luck</span>
            <span className="brand-tagline">events made special</span>
          </div>
        )}
      </div>

      <button className="collapse-btn" onClick={onToggle} title={collapsed ? 'Expand' : 'Collapse'}>
        {collapsed ? '▶' : '◀'}
      </button>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${activeMenu === item.id ? 'active' : ''}`}
            onClick={() => onMenuSelect(item.id)}
            title={collapsed ? item.label : ''}
          >
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span className="nav-label">{item.label}</span>}
            {!collapsed && activeMenu === item.id && <span className="active-indicator"></span>}
          </button>
        ))}
      </nav>

      {!collapsed && (
        <div className="sidebar-footer">
          <span>v1.0.0</span>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
