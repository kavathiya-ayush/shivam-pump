import React, { useState, useEffect } from 'react';

export default function Navbar({ activeTab, setActiveTab, onLogout }) {
  const [isLight, setIsLight] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [salesDropdownOpen, setSalesDropdownOpen] = useState(false);
  const [stocksDropdownOpen, setStocksDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  useEffect(() => {
    if (isLight) {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  }, [isLight]);

  // Click outside handler for dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('.dropdown')) {
        setSalesDropdownOpen(false);
        setStocksDropdownOpen(false);
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const toggleTheme = () => setIsLight(!isLight);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    setSalesDropdownOpen(false);
    setStocksDropdownOpen(false);
    setProfileDropdownOpen(false);
  };

  return (
    <>
      <nav className="navbar">
        <a href="#" className="nav-left" onClick={(e) => { e.preventDefault(); handleNavClick('generate-invoice'); }}>
          <span className="logo-text">
            {/* The original logo image was in images/logo-3.png. We don't have it in the React src/assets yet, 
                so we'll just use a styled div matching the original logo-icon class if the image fails. */}
            <div className="logo-icon"></div>
            SHIVAM
          </span>
        </a>

        <div className="nav-center">
          <a href="#" className={`nav-link ${activeTab === 'generate-invoice' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('generate-invoice'); }}>
            <i className="fa fa-home"></i> Home
          </a>
          <a href="#" className={`nav-link ${activeTab === 'clients' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('clients'); }}>
            <i className="fa fa-users"></i> Clients
          </a>
          <a href="#" className={`nav-link ${activeTab === 'complete-items' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('complete-items'); }}>
            <i className="fa fa-archive"></i> Complete Item
          </a>

          <div className={`dropdown ${salesDropdownOpen ? 'open' : ''}`} onClick={(e) => { e.stopPropagation(); setSalesDropdownOpen(!salesDropdownOpen); setStocksDropdownOpen(false); setProfileDropdownOpen(false); }}>
            <a href="#" className={`nav-link ${activeTab === 'sales' ? 'active' : ''}`} onClick={(e) => e.preventDefault()}>
              <i className="fa fa-list"></i> Sales <i className="fa fa-angle-down" style={{ fontSize: '14px', marginLeft: '4px' }}></i>
            </a>
            <div className="dropdown-menu">
              <a href="#" className={`dropdown-item ${activeTab === 'sales' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('sales'); }}>
                <div className="item-content"><i className="fa fa-bar-chart"></i> Sales Data & Invoices</div>
              </a>
            </div>
          </div>

          <div className={`dropdown ${stocksDropdownOpen ? 'open' : ''}`} onClick={(e) => { e.stopPropagation(); setStocksDropdownOpen(!stocksDropdownOpen); setSalesDropdownOpen(false); setProfileDropdownOpen(false); }}>
            <a href="#" className={`nav-link ${(activeTab === 'inventory' || activeTab === 'categories') ? 'active' : ''}`} onClick={(e) => e.preventDefault()}>
              <i className="fa fa-archive"></i> Stocks <i className="fa fa-angle-down" style={{ fontSize: '14px', marginLeft: '4px' }}></i>
            </a>
            <div className="dropdown-menu">
              <a href="#" className={`dropdown-item ${activeTab === 'inventory' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('inventory'); }}>
                <div className="item-content"><i className="fa fa-archive"></i> Manage Stocks</div>
              </a>
              <a href="#" className={`dropdown-item ${activeTab === 'categories' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('categories'); }}>
                <div className="item-content"><i className="fa fa-tags"></i> Category</div>
              </a>
            </div>
          </div>

          <a href="#" className={`nav-link ${activeTab === 'pumps' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('pumps'); }}>
            <i className="fa fa-cog"></i> Pumps
          </a>
          <a href="#" className={`nav-link ${activeTab === 'settings' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('settings'); }}>
            <i className="fa fa-gears"></i> Setting
          </a>
        </div>

        <div className="nav-right">
          <button className="icon-btn" id="themeToggle" title="Toggle Theme" onClick={toggleTheme}>
            <i className={isLight ? 'fa fa-sun-o' : 'fa fa-moon-o'} style={{ transition: 'all 0.3s' }}></i>
          </button>

          <div className={`dropdown ${profileDropdownOpen ? 'open' : ''}`} id="profileDropdown" onClick={(e) => { e.stopPropagation(); setProfileDropdownOpen(!profileDropdownOpen); setSalesDropdownOpen(false); setStocksDropdownOpen(false); }}>
            <button className={`user-profile-btn ${profileDropdownOpen ? 'active' : ''}`} id="profileBtn">
              <div className="avatar-container">
                <img src="https://i.pravatar.cc/150?img=11" alt="User Avatar" />
              </div>
              <div className="user-info">
                <span className="user-name">Admin</span>
                <span className="user-role">Management</span>
              </div>
            </button>
            <div className="dropdown-menu">
              <div className="dropdown-header"><p>My Account</p></div>
              <a href="#" className="dropdown-item" onClick={(e) => { e.preventDefault(); handleNavClick('settings'); }}>
                <div className="item-content"><i className="fa fa-gears"></i> Settings</div>
              </a>
              <div style={{ height: '1px', background: 'rgba(128,128,128,0.15)', margin: '8px 0' }}></div>
              <a href="#" className="dropdown-item logout-btn" onClick={(e) => { e.preventDefault(); onLogout(); }}>
                <div className="item-content"><i className="fa fa-sign-out"></i> Logout</div>
              </a>
            </div>
          </div>

          <button className={`hamburger-btn ${mobileMenuOpen ? 'open' : ''}`} id="hamburgerBtn" onClick={toggleMobileMenu}>
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      <div className={`mobile-nav-menu ${mobileMenuOpen ? 'open' : ''}`} id="mobileMenu">
        <a href="#" className={`mobile-nav-link ${activeTab === 'generate-invoice' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('generate-invoice'); }}><i className="fa fa-home"></i> Home</a>
        <a href="#" className={`mobile-nav-link ${activeTab === 'clients' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('clients'); }}><i className="fa fa-users"></i> Clients</a>
        <a href="#" className={`mobile-nav-link ${activeTab === 'complete-items' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('complete-items'); }}><i className="fa fa-archive"></i> Complete Item</a>
        
        <div style={{ paddingLeft: '20px', borderLeft: '2px solid var(--accent-primary)', margin: '5px 0', borderRadius: '4px' }}>
          <a href="#" className={`mobile-nav-link ${activeTab === 'sales' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('sales'); }}><i className="fa fa-bar-chart"></i> Sales & Invoices</a>
        </div>

        <div style={{ paddingLeft: '20px', borderLeft: '2px solid var(--accent-primary)', margin: '5px 0', borderRadius: '4px' }}>
          <a href="#" className={`mobile-nav-link ${activeTab === 'inventory' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('inventory'); }}><i className="fa fa-archive"></i> Manage Stocks</a>
          <a href="#" className={`mobile-nav-link ${activeTab === 'categories' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('categories'); }}><i className="fa fa-tags"></i> Category</a>
        </div>

        <a href="#" className={`mobile-nav-link ${activeTab === 'pumps' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('pumps'); }}><i className="fa fa-cog"></i> Pumps</a>
        <a href="#" className={`mobile-nav-link ${activeTab === 'settings' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); handleNavClick('settings'); }}><i className="fa fa-gears"></i> Setting</a>
        
        <div style={{ height: '1px', background: 'rgba(128,128,128,0.2)', margin: '10px 0' }}></div>
        <a href="#" className="mobile-nav-link" id="mobileThemeToggle" onClick={(e) => { e.preventDefault(); toggleTheme(); }}><i className={isLight ? 'fa fa-sun-o' : 'fa fa-moon-o'}></i> Toggle Theme</a>
        <a href="#" className="mobile-nav-link logout-btn" onClick={(e) => { e.preventDefault(); onLogout(); }}><i className="fa fa-sign-out"></i> Logout</a>
      </div>
    </>
  );
}
