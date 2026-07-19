import { useState, useEffect } from 'react';
import './index.css';
import Layout from './components/Layout';
import GenerateInvoice from './pages/GenerateInvoice';
import Clients from './pages/Clients';
import Categories from './pages/Categories';
import Sales from './pages/Sales';
import Inventory from './pages/Inventory';
import Pumps from './pages/Pumps';
import CompleteItems from './pages/CompleteItems';
import Settings from './pages/Settings';
import Login from './pages/Login';

function App() {
  const [activeTab, setActiveTab] = useState('generate-invoice');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    sessionStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    sessionStorage.removeItem('user');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'generate-invoice': return <GenerateInvoice />;
      case 'sales': return <Sales />;
      case 'inventory': return <Inventory />;
      case 'categories': return <Categories />;
      case 'complete-items': return <CompleteItems />;
      case 'pumps': return <Pumps />;
      case 'clients': return <Clients />;
      case 'settings': return <Settings />;
      default: return <div>Select a module</div>;
    }
  };

  if (loading) return null;

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout}>
      <div className="topbar">
        <h1 className="page-title">
          {activeTab.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
        </h1>
      </div>
      {renderContent()}
    </Layout>
  );
}

export default App;
