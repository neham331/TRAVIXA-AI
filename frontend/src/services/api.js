import axios from 'axios';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Send a query to the LAMKA-XAI backend
 * @param {Object} params - Query parameters
 * @param {string} params.query - User's question
 * @param {Object} params.location - Location info (optional)
 * @param {string} params.language_preference - Preferred response language (optional)
 * @param {boolean} params.include_explanation - Include XAI explanation (default: true)
 */
export const sendQuery = async ({ query, location, language_preference, include_explanation = true }) => {
  try {
    const response = await api.post('/query', {
      query,
      location,
      language_preference,
      include_explanation,
    });
    return response.data;
  } catch (error) {
    console.error('Query error:', error);
    throw error.response?.data || { detail: 'Failed to process query' };
  }
};

/**
 * Detect user location
 */
export const detectLocation = async () => {
  try {
    const response = await api.post('/detect-location');
    return response.data;
  } catch (error) {
    console.error('Location detection error:', error);
    return null;
  }
};

/**
 * Get system health status
 */
export const getHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Health check error:', error);
    return { status: 'unhealthy' };
  }
};

/**
 * Get system statistics
 */
export const getStats = async () => {
  try {
    const response = await api.get('/stats');
    return response.data;
  } catch (error) {
    console.error('Stats error:', error);
    return null;
  }
};

/**
 * Get list of schemes
 * @param {Object} filters - Optional filters
 * @param {string} filters.state - Filter by state
 * @param {string} filters.category - Filter by category
 */
export const getSchemes = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.state) params.append('state', filters.state);
    if (filters.category) params.append('category', filters.category);

    const response = await api.get(`/schemes?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching schemes:', error);
    throw error;
  }
};

export const getRecommendations = async (profile) => {
  try {
    const response = await api.post('/recommend', { profile });
    return response.data;
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    throw error;
  }
};

export default api;
