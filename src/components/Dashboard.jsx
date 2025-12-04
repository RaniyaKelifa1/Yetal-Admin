import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Users, MousePointerClick, Package, Eye } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getDashboardStats, generateVisitData, generateProductClickData, getTopProducts } from '../services/mockData';
import './Dashboard.css';

const StatCard = ({ title, value, change, icon: Icon, trend }) => (
  <div className="stat-card">
    <div className="stat-header">
      <span className="stat-title">{title}</span>
      <Icon className="stat-icon" size={24} />
    </div>
    <div className="stat-value">{value}</div>
    {change && (
      <div className={`stat-change ${trend}`}>
        {trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        <span>{Math.abs(change)}%</span>
      </div>
    )}
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [visitData, setVisitData] = useState([]);
  const [clickData, setClickData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Load dashboard data
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [statsData, visitsData, clicksData, productsData] = await Promise.all([
          getDashboardStats(),
          generateVisitData(),
          generateProductClickData(7),
          getTopProducts(5)
        ]);

        setStats(statsData);
        setVisitData(visitsData);
        setClickData(clicksData);
        setTopProducts(productsData);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!stats) return <div className="loading">No data available</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard Overview</h1>
        <p className="dashboard-subtitle">Welcome to Yetal Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          title="Today's Visits"
          value={stats.todayVisits.toLocaleString()}
          change={stats.visitChange}
          trend={stats.visitChange > 0 ? 'up' : 'down'}
          icon={Eye}
        />
        {/* <StatCard
          title="Total Products"
          value={stats.totalProducts}
          icon={Package}
        /> */}
        <StatCard
          title="Total Clicks"
          value={stats.totalClicks.toLocaleString()}
          icon={MousePointerClick}
        />
        {/* <StatCard
          title="Unique Visitors"
          value={stats.uniqueVisitors.toLocaleString()}
          icon={Users}
        /> */}
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Website Visits Chart */}
        <div className="chart-card">
          <h2>Website Visits (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={visitData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              />
              <Legend />
              <Line type="monotone" dataKey="visits" stroke="#EA580C" strokeWidth={2} name="Total Visits" />
              <Line type="monotone" dataKey="uniqueVisitors" stroke="#50C878" strokeWidth={2} name="Unique Visitors" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Product Clicks Chart */}
        <div className="chart-card">
          <h2>Product Clicks (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={clickData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
              />
              <Legend />
              <Bar dataKey={topProducts[0]?.name} fill="#EA580C" />
              <Bar dataKey={topProducts[1]?.name} fill="#50C878" />
              <Bar dataKey={topProducts[2]?.name} fill="#FF6B6B" />
              <Bar dataKey={topProducts[3]?.name} fill="#9B59B6" />
              <Bar dataKey={topProducts[4]?.name} fill="#F39C12" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="table-card">
        <h2>Top 5 Products by Clicks</h2>
        <table className="products-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Clicks</th>
              <th>Last Clicked</th>
            </tr>
          </thead>
          <tbody>
            {topProducts.map((product, index) => (
              <tr key={product.id}>
                <td className="rank">#{index + 1}</td>
                <td>
                  <div className="product-cell">
                    {/* <img src={product.imageUrl} alt={product.name} className="product-thumb" /> */}
                    <span>{product.title}</span>
                  </div>
                </td>
                <td>{product.category}</td>
                <td>${product.price}</td>
                <td className="clicks-cell">{product.clicks.toLocaleString()}</td>
                <td>{new Date(product.lastClicked).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;

