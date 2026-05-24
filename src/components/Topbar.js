import React from 'react';
import './Topbar.css';

const pageTitles = {
  dashboard:      { title: 'Dashboard',             subtitle: 'Welcome back! Here\'s what\'s happening today.' },
  sales:          { title: 'Sales',                 subtitle: 'Track and manage your ice cream sales.' },
  discounts:      { title: 'Discounts',             subtitle: 'Manage seasonal and promotional offers.' },
  stock:          { title: 'Stock Management',      subtitle: 'Monitor inventory levels and movements.' },
  'raw-materials':{ title: 'Raw Materials Manager', subtitle: 'Manage ingredients and supplies.' },
  clients:        { title: 'Client Manager',        subtitle: 'View and manage your customer accounts.' },
  employees:      { title: 'Employee Manager',      subtitle: 'Track attendance and daily wages.' },
  suppliers:      { title: 'Supplier Manager',      subtitle: 'Manage supplier contacts and categories.' },
  purchases:      { title: 'Purchases',             subtitle: 'Track material purchases, deliveries and payments.' },
};

function Topbar({ activeMenu, user, onLogout }) {
  const page = pageTitles[activeMenu] || pageTitles.dashboard;
  const initials = user?.name?.split(' ').map(n => n[0]).join('') || 'U';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2 className="page-title">{page.title}</h2>
        <p className="page-subtitle">{page.subtitle}</p>
      </div>
      <div className="topbar-right">
        <div className="user-info">
          <div className="avatar">{initials}</div>
          <div className="user-details">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">{user?.role}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout} title="Logout">
          <span>⏻</span>
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
