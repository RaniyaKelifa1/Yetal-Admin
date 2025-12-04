# Frontend-Backend Integration Guide

This guide explains how the Yetal Admin frontend connects to the backend API.

## 🔗 Connection Setup

### 1. Environment Configuration

The frontend uses environment variables to configure the API URL:

**File: `.env`**
```env
VITE_API_URL=http://localhost:5000
```

You can change this URL to point to your production backend when deploying.

### 2. API Service Layer

**File: `src/services/api.js`**

This file contains all API calls using Axios:
- `getDashboardStats()` - Fetch dashboard statistics
- `getProductClicks(limit)` - Get product click data
- `getDailyVisits(days)` - Get daily visit statistics
- `getVisitsSummary()` - Get visit summary
- `getHourlyVisits()` - Get hourly visit distribution
- `getClicksByCategory()` - Get clicks by category
- `trackProductClick(productId, ipAddress, userAgent)` - Track a click
- `trackSiteVisit(visitedPage, referrer, ipAddress, userAgent)` - Track a visit

### 3. Data Service Wrapper

**File: `src/services/mockData.js`**

This file wraps the API calls and provides:
- Automatic fallback to mock data if API is unavailable
- Consistent interface for components
- Error handling

**Toggle between real API and mock data:**
```javascript
// In mockData.js
const USE_MOCK_DATA = false; // Set to true to use mock data
```

## 🚀 Running the Full Stack

### Step 1: Start the Backend

```bash
cd backend
npm start
```

Backend will run on `http://localhost:5000`

### Step 2: Start the Frontend

```bash
cd yetal-admin
npm run dev
```

Frontend will run on `http://localhost:5173` or `http://localhost:5174`

### Step 3: Verify Connection

Open the browser console and check for:
- ✅ No CORS errors
- ✅ Successful API calls (200 status)
- ✅ Data loading in the dashboard

## 📊 Component Integration

### Dashboard Component

**File: `src/components/Dashboard.jsx`**

Fetches data on mount:
```javascript
useEffect(() => {
  const loadData = async () => {
    const [statsData, visitsData, clicksData, productsData] = await Promise.all([
      getDashboardStats(),
      generateVisitData(),
      generateProductClickData(7),
      getTopProducts(5)
    ]);
    // ... set state
  };
  loadData();
}, []);
```

### Product Analytics Component

**File: `src/components/ProductAnalytics.jsx`**

Loads product data and category analytics:
```javascript
useEffect(() => {
  const loadData = async () => {
    const [productsData, categoryDataResult] = await Promise.all([
      getTopProducts(100),
      getProductsByCategory()
    ]);
    // ... set state
  };
  loadData();
}, []);
```

### Visit Analytics Component

**File: `src/components/VisitAnalytics.jsx`**

Fetches visit and hourly data:
```javascript
useEffect(() => {
  const loadData = async () => {
    const [visits, hourly] = await Promise.all([
      generateVisitData(30),
      getHourlyVisits()
    ]);
    // ... set state
  };
  loadData();
}, []);
```

## 🔧 Troubleshooting

### CORS Errors

If you see CORS errors in the console:

1. **Check backend CORS configuration** in `backend/server.js`:
   ```javascript
   app.use(cors()); // Should allow all origins in development
   ```

2. **For production**, configure specific origins:
   ```javascript
   app.use(cors({
     origin: 'https://yourdomain.com'
   }));
   ```

### Connection Refused

If API calls fail with "Connection Refused":

1. **Verify backend is running**:
   ```bash
   curl http://localhost:5000/health
   ```

2. **Check the API URL** in `.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

3. **Restart the frontend** after changing `.env`:
   ```bash
   npm run dev
   ```

### No Data Showing

If the dashboard shows no data:

1. **Check browser console** for errors
2. **Verify database has data**:
   ```sql
   SELECT COUNT(*) FROM products;
   SELECT COUNT(*) FROM product_clicks;
   SELECT COUNT(*) FROM site_visits;
   ```

3. **Enable mock data temporarily** to test UI:
   ```javascript
   // In mockData.js
   const USE_MOCK_DATA = true;
   ```

### API Returns Empty Arrays

If API returns `{ success: true, data: [] }`:

1. **Database might be empty** - Add some test data
2. **Check database connection** in backend logs
3. **Verify SQL queries** are correct for your schema

## 📝 API Response Format

All API responses follow this format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## 🔐 Adding Authentication

To add authentication to API calls:

1. **Store auth token** (e.g., in localStorage):
   ```javascript
   localStorage.setItem('authToken', token);
   ```

2. **Add to API client** in `api.js`:
   ```javascript
   apiClient.interceptors.request.use((config) => {
     const token = localStorage.getItem('authToken');
     if (token) {
       config.headers.Authorization = `Bearer ${token}`;
     }
     return config;
   });
   ```

3. **Handle 401 errors**:
   ```javascript
   apiClient.interceptors.response.use(
     (response) => response,
     (error) => {
       if (error.response?.status === 401) {
         // Redirect to login
         window.location.href = '/login';
       }
       return Promise.reject(error);
     }
   );
   ```

## 🌐 Deployment

### Frontend Deployment

1. **Update `.env` for production**:
   ```env
   VITE_API_URL=https://api.yourdomain.com
   ```

2. **Build the frontend**:
   ```bash
   npm run build
   ```

3. **Deploy the `dist` folder** to your hosting service

### Backend Deployment

1. **Set environment variables** on your server
2. **Update CORS** to allow your frontend domain
3. **Use a process manager** like PM2:
   ```bash
   pm2 start server.js --name yetal-api
   ```

## 📚 Additional Resources

- [Axios Documentation](https://axios-http.com/)
- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Express CORS](https://expressjs.com/en/resources/middleware/cors.html)

## ✅ Checklist

Before going to production:

- [ ] Backend is running and accessible
- [ ] Database is populated with data
- [ ] Frontend `.env` points to correct API URL
- [ ] CORS is configured for production domain
- [ ] API authentication is implemented (if needed)
- [ ] Error handling is tested
- [ ] Loading states work correctly
- [ ] All API endpoints return expected data

