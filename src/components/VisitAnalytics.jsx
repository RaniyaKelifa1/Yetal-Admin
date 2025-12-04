import { useState, useEffect } from 'react';
import { Users, Eye, FileText, Clock } from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { generateVisitData, getHourlyVisits } from '../services/mockData';
import './VisitAnalytics.css';

const VisitAnalytics = () => {
  const [visitData, setVisitData] = useState([]);
  const [hourlyData, setHourlyData] = useState([]);
  const [timeRange, setTimeRange] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [visits, hourly] = await Promise.all([
          generateVisitData(30),
          getHourlyVisits()
        ]);
        setVisitData(visits);
        setHourlyData(hourly);
      } catch (error) {
        console.error('Error loading visit analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredData = visitData.slice(-timeRange);

  const totalVisits = filteredData.reduce((sum, day) => sum + (day.visits || 0), 0);
  const totalUniqueVisitors = filteredData.reduce((sum, day) => sum + (day.uniqueVisitors || 0), 0);
  const totalPageViews = filteredData.reduce((sum, day) => sum + (day.pageViews || 0), 0);
  const avgVisitsPerDay = filteredData.length > 0 ? Math.round(totalVisits / filteredData.length) : 0;

  const todayData = visitData[visitData.length - 1] || {};
  const yesterdayData = visitData[visitData.length - 2] || {};

  const visitChange = yesterdayData.visits
    ? ((todayData.visits - yesterdayData.visits) / yesterdayData.visits * 100).toFixed(1)
    : 0;

  if (loading) return <div className="loading">Loading visit analytics...</div>;

  return (
    <div className="visit-analytics">
      <div className="visit-header">
        <h1>Website Visit Analytics</h1>
        <p className="visit-subtitle">Track and analyze your website traffic</p>
      </div>

      {/* Time Range Selector */}
      <div className="time-range-selector">
        <button 
          className={timeRange === 7 ? 'active' : ''} 
          onClick={() => setTimeRange(7)}
        >
          Last 7 Days
        </button>
        <button 
          className={timeRange === 14 ? 'active' : ''} 
          onClick={() => setTimeRange(14)}
        >
          Last 14 Days
        </button>
        <button 
          className={timeRange === 30 ? 'active' : ''} 
          onClick={() => setTimeRange(30)}
        >
          Last 30 Days
        </button>
      </div>

      {/* Stats Cards */}
      <div className="visit-stats-grid">
        <div className="visit-stat-card">
          <div className="visit-stat-icon-wrapper" style={{ background: '#e3f2fd' }}>
            <Eye className="visit-stat-icon" style={{ color: '#1976d2' }} />
          </div>
          <div className="visit-stat-content">
            <div className="visit-stat-label">Total Visits</div>
            <div className="visit-stat-value">{totalVisits.toLocaleString()}</div>
            <div className={`visit-stat-change ${visitChange >= 0 ? 'positive' : 'negative'}`}>
              {visitChange >= 0 ? '+' : ''}{visitChange}% from yesterday
            </div>
          </div>
        </div>

        <div className="visit-stat-card">
          <div className="visit-stat-icon-wrapper" style={{ background: '#e8f5e9' }}>
            <Users className="visit-stat-icon" style={{ color: '#388e3c' }} />
          </div>
          <div className="visit-stat-content">
            <div className="visit-stat-label">Unique Visitors</div>
            <div className="visit-stat-value">{totalUniqueVisitors.toLocaleString()}</div>
            <div className="visit-stat-info">
              {((totalUniqueVisitors / totalVisits) * 100).toFixed(1)}% of total visits
            </div>
          </div>
        </div>

        <div className="visit-stat-card">
          <div className="visit-stat-icon-wrapper" style={{ background: '#fff3e0' }}>
            <FileText className="visit-stat-icon" style={{ color: '#f57c00' }} />
          </div>
          <div className="visit-stat-content">
            <div className="visit-stat-label">Page Views</div>
            <div className="visit-stat-value">{totalPageViews.toLocaleString()}</div>
            <div className="visit-stat-info">
              {(totalPageViews / totalVisits).toFixed(1)} pages per visit
            </div>
          </div>
        </div>

        <div className="visit-stat-card">
          <div className="visit-stat-icon-wrapper" style={{ background: '#f3e5f5' }}>
            <Clock className="visit-stat-icon" style={{ color: '#7b1fa2' }} />
          </div>
          <div className="visit-stat-content">
            <div className="visit-stat-label">Avg Daily Visits</div>
            <div className="visit-stat-value">{avgVisitsPerDay.toLocaleString()}</div>
            <div className="visit-stat-info">
              Over {timeRange} days
            </div>
          </div>
        </div>
      </div>

      {/* Main Visits Chart */}
      <div className="visit-chart-card">
        <h2>Visits Over Time</h2>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EA580C" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#EA580C" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorUnique" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#50C878" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#50C878" stopOpacity={0}/>
              </linearGradient>
            </defs>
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
            <Area 
              type="monotone" 
              dataKey="visits" 
              stroke="#EA580C" 
              fillOpacity={1} 
              fill="url(#colorVisits)" 
              name="Total Visits"
            />
            <Area 
              type="monotone" 
              dataKey="uniqueVisitors" 
              stroke="#50C878" 
              fillOpacity={1} 
              fill="url(#colorUnique)" 
              name="Unique Visitors"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Secondary Charts */}
      <div className="visit-charts-grid">
        {/* Page Views Chart */}
        <div className="visit-chart-card">
          <h2>Page Views Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={filteredData}>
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
              <Line 
                type="monotone" 
                dataKey="pageViews" 
                stroke="#F39C12" 
                strokeWidth={2}
                name="Page Views"
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Hourly Distribution */}
        <div className="visit-chart-card">
          <h2>Hourly Visit Distribution (Today)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="hour" 
                tick={{ fontSize: 11 }}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="visits" fill="#9B59B6" name="Visits" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Table */}
      <div className="visit-table-card">
        <h2>Daily Visit Summary</h2>
        <div className="visit-table-container">
          <table className="visit-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Total Visits</th>
                <th>Unique Visitors</th>
                <th>Page Views</th>
                <th>Pages/Visit</th>
                <th>Return Rate</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.slice().reverse().map((day, index) => {
                const visits = day.visits || 0;
                const uniqueVisitors = day.uniqueVisitors || day.unique_visitors || 0;
                const pageViews = day.pageViews || day.page_views || 0;
                const pagesPerVisit = visits > 0 ? (pageViews / visits).toFixed(2) : '0.00';
                const returnRate = visits > 0 ? ((1 - uniqueVisitors / visits) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={index}>
                    <td className="date-cell">
                      {new Date(day.date || day.visit_date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="number-cell">{visits.toLocaleString()}</td>
                    <td className="number-cell">{uniqueVisitors.toLocaleString()}</td>
                    <td className="number-cell">{pageViews.toLocaleString()}</td>
                    <td className="number-cell">{pagesPerVisit}</td>
                    <td className="number-cell">{returnRate}%</td>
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

export default VisitAnalytics;

