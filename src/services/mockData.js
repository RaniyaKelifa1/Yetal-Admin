/**
 * Data service for Yetal Admin Dashboard
 * This file wraps the API calls and provides a consistent interface
 * Falls back to mock data if API is unavailable
 */

import * as api from './api.js';

// Flag to use mock data (set to false to use real API)
const USE_MOCK_DATA = false;

// ==================== Helper Functions ====================

// Generate random data for the last N days (for mock data)
const generateDateRange = (days) => {
  const dates = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

// ==================== Mock Data (Fallback) ====================

const mockProducts = [
  {
    id: 1,
    title: "Wireless Bluetooth Headphones",
    category: "Electronics",
    price: 79.99,
    clicks: 1245,
    lastClicked: "2025-11-11T10:30:00Z",
  },
  {
    id: 2,
    title: "Smart Watch Series 5",
    category: "Electronics",
    price: 299.99,
    clicks: 2103,
    lastClicked: "2025-11-11T09:15:00Z",
  },
  {
    id: 3,
    title: "Ergonomic Office Chair",
    category: "Furniture",
    price: 249.99,
    clicks: 876,
    lastClicked: "2025-11-11T08:45:00Z",
  },
];

const generateMockVisitData = (days = 30) => {
  const dates = generateDateRange(days);
  return dates.map(date => ({
    date,
    visits: Math.floor(Math.random() * 5000) + 2000,
    uniqueVisitors: Math.floor(Math.random() * 3000) + 1000,
    pageViews: Math.floor(Math.random() * 15000) + 5000
  }));
};

const generateMockHourlyVisits = () => {
  const hours = [];
  for (let i = 0; i < 24; i++) {
    hours.push({
      hour: i,
      visits: Math.floor(Math.random() * 500) + 100
    });
  }
  return hours;
};

// ==================== API Wrapper Functions ====================

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async () => {
  if (USE_MOCK_DATA) {
    const totalClicks = mockProducts.reduce((sum, product) => sum + product.clicks, 0);
    return {
      totalProducts: mockProducts.length,
      totalClicks,
      todayVisits: 3456,
      visitChange: 7.9,
      uniqueVisitors: 2134,
      avgClicksPerProduct: Math.round(totalClicks / mockProducts.length)
    };
  }

  try {
    const response = await api.getDashboardStats();
    return response.data;
  } catch (error) {
    console.error('Failed to fetch dashboard stats, using mock data:', error);
    return getDashboardStats(); // Fallback to mock
  }
};

/**
 * Get top products by clicks
 */
export const getTopProducts = async (limit = 10) => {
  if (USE_MOCK_DATA) {
    return [...mockProducts]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, limit);
  }

  try {
    const response = await api.getProductClicks(limit);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch top products, using mock data:', error);
    return mockProducts.slice(0, limit);
  }
};

/**
 * Get visit data for the last N days
 */
export const generateVisitData = async (days = 30) => {
  if (USE_MOCK_DATA) {
    return generateMockVisitData(days);
  }

  try {
    const response = await api.getDailyVisits(days);
    // Transform data to add pageViews estimate (visits * 2-5 pages per visit)
    const data = response.data.map(day => ({
      ...day,
      pageViews: day.pageViews || day.page_views || Math.floor(day.visits * (2 + Math.random() * 3))
    }));
    return data;
  } catch (error) {
    console.error('Failed to fetch visit data, using mock data:', error);
    return generateMockVisitData(days);
  }
};

/**
 * Get hourly visit distribution
 */
export const getHourlyVisits = async () => {
  if (USE_MOCK_DATA) {
    return generateMockHourlyVisits();
  }

  try {
    const response = await api.getHourlyVisits();
    return response.data;
  } catch (error) {
    console.error('Failed to fetch hourly visits, using mock data:', error);
    return generateMockHourlyVisits();
  }
};

/**
 * Get products by category
 */
export const getProductsByCategory = async () => {
  if (USE_MOCK_DATA) {
    const categories = {};
    mockProducts.forEach(product => {
      if (!categories[product.category]) {
        categories[product.category] = {
          category: product.category,
          productCount: 0,
          totalClicks: 0
        };
      }
      categories[product.category].productCount++;
      categories[product.category].totalClicks += product.clicks;
    });
    return Object.values(categories);
  }

  try {
    const response = await api.getClicksByCategory();
    return response.data;
  } catch (error) {
    console.error('Failed to fetch products by category, using mock data:', error);
    return [];
  }
};

/**
 * Search products
 */
export const searchProducts = async (query) => {
  // For now, this uses client-side filtering
  // You can add a backend search endpoint later
  const products = await getTopProducts(100);
  const lowerQuery = query.toLowerCase();
  return products.filter(product =>
    product.title?.toLowerCase().includes(lowerQuery) ||
    product.category?.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Generate product click data over time
 */
export const generateProductClickData = async (days = 7) => {
  // This would need a specific backend endpoint
  // For now, return empty array or implement client-side aggregation
  const dates = generateDateRange(days);
  return dates.map(date => ({ date }));
};

// Export API functions for direct use
export { api };

