import { useState, useEffect } from 'react';
import { Search, TrendingUp, Package, MousePointerClick } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import './ProductAnalytics.css';

const COLORS = ['#EA580C', '#50C878', '#FF6B6B', '#9B59B6', '#F97316', '#1ABC9C', '#E74C3C', '#3498DB'];
const CATEGORY_DISPLAY_LIMIT = 6; // show top N categories in pie, group rest into 'Other'

const ProductAnalytics = () => {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('clicks');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Fetch product clicks data from API
        const response = await fetch('/api/analytics/product-clicks?limit=100');
        const result = await response.json();
        
        if (result.success) {
          const productsData = result.data;
          setProducts(productsData);
          setAllProducts(productsData);
          
          // Generate category data from products
          const categoryMap = {};
          productsData.forEach(product => {
            const category = product.category || 'Uncategorized';
            if (!categoryMap[category]) {
              categoryMap[category] = {
                category: category,
                totalClicks: 0
              };
            }
            categoryMap[category].totalClicks += product.clicks || 0;
          });
          
          const categoryDataResult = Object.values(categoryMap);
          setCategoryData(categoryDataResult);
        } else {
          console.error('Failed to load product analytics:', result.message);
        }
      } catch (error) {
        console.error('Error loading product analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setProducts(allProducts);
    } else {
      const filtered = allProducts.filter(product => {
        const productName = (product.title || product.name || '').toLowerCase();
        const productCategory = (product.category || '').toLowerCase();
        const searchTerm = query.toLowerCase();
        return productName.includes(searchTerm) || productCategory.includes(searchTerm);
      });
      setProducts(filtered);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const sortedProducts = [...products].sort((a, b) => {
    const multiplier = sortOrder === 'asc' ? 1 : -1;
    if (sortBy === 'clicks') return ((a.clicks || 0) - (b.clicks || 0)) * multiplier;
    if (sortBy === 'name') return (a.title || '').localeCompare(b.title || '') * multiplier;
    if (sortBy === 'price') return ((a.price || 0) - (b.price || 0)) * multiplier;
    if (sortBy === 'category') return (a.category || '').localeCompare(b.category || '') * multiplier;
    return 0;
  });

  const totalClicks = products.reduce((sum, p) => sum + (p.clicks || 0), 0);
  const avgClicks = products.length > 0 ? Math.round(totalClicks / products.length) : 0;

  if (loading) return <div className="loading">Loading product analytics...</div>;

  return (
    <div className="product-analytics">
      <div className="analytics-header">
        <h1>Product Analytics</h1>
        <p className="analytics-subtitle">Detailed insights into product performance</p>
      </div>

      {/* Summary Stats */}
      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <Package className="analytics-stat-icon" />
          <div>
            <div className="analytics-stat-value">{products.length}</div>
            <div className="analytics-stat-label">Total Products</div>
          </div>
        </div>
        <div className="analytics-stat-card">
          <MousePointerClick className="analytics-stat-icon" />
          <div>
            <div className="analytics-stat-value">{totalClicks.toLocaleString()}</div>
            <div className="analytics-stat-label">Total Clicks</div>
          </div>
        </div>
        <div className="analytics-stat-card">
          <TrendingUp className="analytics-stat-icon" />
          <div>
            <div className="analytics-stat-value">{avgClicks}</div>
            <div className="analytics-stat-label">Avg Clicks/Product</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="analytics-charts">
        {/* Category Distribution */}
        <div className="analytics-chart-card">
          <h2>Clicks by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              {(() => {
                if (!Array.isArray(categoryData) || categoryData.length === 0) return null;
                // sort categories by clicks desc
                const sorted = [...categoryData].sort((a, b) => (b.totalClicks || 0) - (a.totalClicks || 0));
                const top = sorted.slice(0, CATEGORY_DISPLAY_LIMIT);
                const rest = sorted.slice(CATEGORY_DISPLAY_LIMIT);
                if (rest.length > 0) {
                  const otherTotal = rest.reduce((s, r) => s + (r.totalClicks || 0), 0);
                  top.push({ category: 'Other', totalClicks: otherTotal });
                }
                return (
                  <>
                    <Pie
                      data={top}
                      dataKey="totalClicks"
                      nameKey="category"
                      cx="45%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={30}
                      labelLine={false}
                      label={({ category, totalClicks }) => `${category}: ${totalClicks}`}
                    >
                      {top.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend layout="vertical" verticalAlign="middle" align="right" wrapperStyle={{ maxHeight: 240, overflowY: 'auto', paddingLeft: 12 }} />
                  </>
                );
              })()}
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products Bar Chart */}
        <div className="analytics-chart-card">
          <h2>Top 10 Products by Clicks</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={sortedProducts.slice(0, 10).map(p => ({
                ...p,
                name: (p.title || 'Unknown').toString()
              }))}
              layout="vertical"
              margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="name"
                width={220}
                tick={{ fontSize: 11, wordBreak: 'break-word' }}
                tickFormatter={(value) => (value.length > 40 ? value.slice(0, 37) + '...' : value)}
              />
              <Tooltip formatter={(value) => [value, 'Clicks']} labelFormatter={(label) => label} />
              <Bar dataKey="clicks" fill="#EA580C" barSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="products-section">
        <div className="products-controls">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>
          <div className="sort-controls">
            <label>Sort by:</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="clicks">Clicks</option>
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="category">Category</option>
            </select>
            <button 
              className="sort-order-btn"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>

        {/* Products Table */}
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th onClick={() => handleSort('name')} className="sortable">
                  Product {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('category')} className="sortable">
                  Category {sortBy === 'category' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('price')} className="sortable">
                  Price {sortBy === 'price' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th onClick={() => handleSort('clicks')} className="sortable">
                  Clicks {sortBy === 'clicks' && (sortOrder === 'asc' ? '↑' : '↓')}
                </th>
                <th>Last Clicked</th>
                <th>Performance</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((product) => {
                const performance = avgClicks > 0 ? ((product.clicks / avgClicks) * 100).toFixed(0) : 0;
                const productName = product.title || 'Unknown Product';
                const priceValue = typeof product.price === 'number'
                  ? product.price.toFixed(2)
                  : parseFloat(product.price || 0).toFixed(2);
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                          <span>{productName}</span>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="category-badge">{product.category || 'Uncategorized'}</span>
                    </td>
                    <td className="price-cell">${priceValue}</td>
                    <td className="clicks-cell">{(product.clicks || 0).toLocaleString()}</td>
                    <td className="date-cell">
                      {product.lastClicked ? new Date(product.lastClicked).toLocaleDateString() : 'N/A'}
                    </td>
                    <td>
                      <div className="performance-bar">
                        <div 
                          className="performance-fill"
                          style={{ 
                            width: `${Math.min(performance, 100)}%`,
                            backgroundColor: performance > 100 ? '#50C878' : performance > 80 ? '#EA580C' : '#F39C12'
                          }}
                        />
                        <span className="performance-text">{performance}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ProductAnalytics;