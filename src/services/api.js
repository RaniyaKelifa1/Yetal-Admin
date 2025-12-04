import axios from 'axios';

// Base API URL - update this to match your backend server
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ==================== Analytics API ====================

/**
 * Get total clicks across all products
 */
export const getTotalClicks = async () => {
  try {
    const response = await apiClient.get('/api/analytics/total-clicks');
    return response.data;
  } catch (error) {
    console.error('Error fetching total clicks:', error);
    throw error;
  }
};

/**
 * Get click counts per product
 * @param {number} limit - Number of products to return (default: 10)
 */
export const getProductClicks = async (limit = 10) => {
  try {
    const response = await apiClient.get('/api/analytics/product-clicks', {
      params: { limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching product clicks:', error);
    throw error;
  }
};

/**
 * Get daily visit statistics
 * @param {number} days - Number of days to fetch (default: 30)
 */
export const getDailyVisits = async (days = 30) => {
  try {
    const response = await apiClient.get('/api/analytics/daily-visits', {
      params: { days },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching daily visits:', error);
    throw error;
  }
};

/**
 * Get visit summary statistics
 */
export const getVisitsSummary = async () => {
  try {
    const response = await apiClient.get('/api/analytics/visits-summary');
    return response.data;
  } catch (error) {
    console.error('Error fetching visits summary:', error);
    throw error;
  }
};

/**
 * Get hourly visit distribution for today
 */
export const getHourlyVisits = async () => {
  try {
    const response = await apiClient.get('/api/analytics/hourly-visits');
    return response.data;
  } catch (error) {
    console.error('Error fetching hourly visits:', error);
    throw error;
  }
};

/**
 * Get clicks grouped by product category
 */
export const getClicksByCategory = async () => {
  try {
    const response = await apiClient.get('/api/analytics/clicks-by-category');
    return response.data;
  } catch (error) {
    console.error('Error fetching clicks by category:', error);
    throw error;
  }
};

/**
 * Get all dashboard statistics in one call
 */
export const getDashboardStats = async () => {
  try {
    const response = await apiClient.get('/api/analytics/dashboard-stats');
    return response.data;
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    throw error;
  }
};

/**
 * Track a product click
 * @param {number} productId - Product ID
 * @param {string} ipAddress - User IP address (optional)
 * @param {string} userAgent - User agent string (optional)
 */
export const trackProductClick = async (productId, ipAddress = null, userAgent = null) => {
  try {
    const response = await apiClient.post('/api/analytics/track-click', {
      productId,
      ipAddress: ipAddress || 'unknown',
      userAgent: userAgent || navigator.userAgent,
    });
    return response.data;
  } catch (error) {
    console.error('Error tracking product click:', error);
    throw error;
  }
};

/**
 * Track a site visit
 * @param {string} visitedPage - Page URL
 * @param {string} referrer - Referrer URL (optional)
 * @param {string} ipAddress - User IP address (optional)
 * @param {string} userAgent - User agent string (optional)
 */
export const trackSiteVisit = async (visitedPage, referrer = null, ipAddress = null, userAgent = null) => {
  try {
    const response = await apiClient.post('/api/analytics/track-visit', {
      visitedPage,
      referrer: referrer || document.referrer || 'direct',
      ipAddress: ipAddress || 'unknown',
      userAgent: userAgent || navigator.userAgent,
    });
    return response.data;
  } catch (error) {
    console.error('Error tracking site visit:', error);
    throw error;
  }
};

/**
 * Check API health
 */
export const checkHealth = async () => {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    console.error('Error checking API health:', error);
    throw error;
  }
};

// ==================== Create/Add Endpoints ====================

/**
 * Add a new product
 * @param {Object} productData - Product information
 * @returns {Promise} API response
 */
export const addProduct = async (productData) => {
  try {
    const response = await apiClient.post('/api/products', productData);
    return response.data;
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
};

/**
 * Add multiple products at once
 * @param {Array} products - Array of product objects
 * @returns {Promise} API response
 */
export const addProductsBulk = async (products) => {
  try {
    const response = await apiClient.post('/api/products/bulk', { products });
    return response.data;
  } catch (error) {
    console.error('Error adding products in bulk:', error);
    throw error;
  }
};

/**
 * Fetch products from S3 via backend proxy (avoids CORS issues)
 * @returns {Promise} API response with products array
 */
export const fetchProductsFromS3 = async () => {
  try {
    const response = await apiClient.get('/api/products/fetch-from-s3');
    return response.data;
  } catch (error) {
    console.error('Error fetching products from S3:', error);
    throw error;
  }
};

// Export the axios instance for custom requests
export default apiClient;
