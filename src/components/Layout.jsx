import React from 'react';
import Navbar from './Navbar';

export default function Layout({ children, activeTab, setActiveTab, onLogout }) {
  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} />
      <main key={activeTab} className="main-content">
        {children}
      </main>
    </div>
  );
}
