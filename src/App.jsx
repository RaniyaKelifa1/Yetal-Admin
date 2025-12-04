import { useState } from 'react';
import { LayoutDashboard, Package, TrendingUp, Menu, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ProductAnalytics from './components/ProductAnalytics';
import VisitAnalytics from './components/VisitAnalytics';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Product Analytics', icon: Package },
    { id: 'visits', label: 'Visit Analytics', icon: TrendingUp },
  ];

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductAnalytics />;
      case 'visits':
        return <VisitAnalytics />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          <div className="logo-section">
            <img
              src="https://s3.eu-north-1.amazonaws.com/yetal.co/yetal+logo.png"
              alt="Yetal Logo"
              className="logo-image"
            />
            {sidebarOpen && (
              <div className="logo-text">
                <h1 className="logo-title">Yetal</h1>
                <p className="logo-subtitle">Admin Panel</p>
              </div>
            )}
          </div>
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                onClick={() => setActiveView(item.id)}
              >
                <div className="nav-item-content">
                  <Icon size={20} className="nav-icon" />
                  {sidebarOpen && <span className="nav-label">{item.label}</span>}
                </div>
                {activeView === item.id && sidebarOpen && (
                  <div className="nav-active-indicator"></div>
                )}
              </button>
            );
          })}
        </nav>

        {sidebarOpen && (
          <div className="sidebar-footer">
            <div className="footer-content">
              <p className="footer-text">© 2025 Yetal</p>
              <p className="version">v1.0.0</p>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <button
          className="mobile-menu-toggle"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          <Menu size={24} />
        </button>
        {renderView()}
      </main>
    </div>
  );
}

export default App;