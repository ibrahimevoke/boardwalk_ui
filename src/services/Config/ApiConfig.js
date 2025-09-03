/**
 * Centralized API Configuration
 * Manages all API base URLs and endpoints consistently across the application
 */

// Environment-based configuration
const getApiConfig = () => {
  // Check for environment variables first
  const envBaseUrl = import.meta.env.VITE_BOT_AZURE_BASE_URL;
  const envBotBaseUrl = import.meta.env.VITE_BOT_BASE_URL;
  
  // Fallback to hardcoded values if environment variables are not set
  const defaultAzureUrl = "http://127.0.0.1:9090/api";
  const defaultBotUrl = "http://127.0.0.1:9090/api";

  return {
    // Primary API base URL (for streaming and query endpoints)
    BASE_API_URL:  defaultAzureUrl || envBaseUrl ,
    
    // Bot API base URL (for session management and other bot endpoints)
    BOT_BASE_URL: defaultAzureUrl || envBaseUrl,
    
    // Specific endpoints
    ENDPOINTS: {
      STREAM_QUERY: '/stream_query',
      QUERY: '/query',
      FEEDBACK: '/feedback',
      GET_ALL_SESSIONS: '/get_all_sessions',
      GET_SESSION: '/get_session',
      DELETE_SESSION: '/delete_session',
    }
  };
};

// Export the configuration
export const API_CONFIG = getApiConfig();

// Helper function to get full URL for an endpoint
export const getApiUrl = (endpoint) => {
  const baseUrl = API_CONFIG.BASE_API_URL.replace(/\/$/, ''); // Remove trailing slash
  const cleanEndpoint = endpoint.replace(/^\//, ''); // Remove leading slash
  const fullUrl = `${baseUrl}/${cleanEndpoint}`;
  console.log('API URL Construction:', { baseUrl, endpoint, cleanEndpoint, fullUrl });
  return fullUrl;
};

// Helper function to get bot URL for an endpoint
export const getBotUrl = (endpoint) => {
  const baseUrl = API_CONFIG.BOT_BASE_URL.replace(/\/$/, ''); // Remove trailing slash
  const cleanEndpoint = endpoint.replace(/^\//, ''); // Remove leading slash
  const fullUrl = `${baseUrl}/${cleanEndpoint}`;
  console.log('Bot URL Construction:', { baseUrl, endpoint, cleanEndpoint, fullUrl });
  return fullUrl;
};

// Export individual values for backward compatibility
export const BASE_API_URL = API_CONFIG.BASE_API_URL;
export const BOT_BASE_URL = API_CONFIG.BOT_BASE_URL;

// Utility function to debug URL construction
export const debugApiConfig = () => {
  console.log('API Configuration Debug:', {
    BASE_API_URL: API_CONFIG.BASE_API_URL,
    BOT_BASE_URL: API_CONFIG.BOT_BASE_URL,
    ENDPOINTS: API_CONFIG.ENDPOINTS,
    sampleUrls: {
      streamQuery: getApiUrl(API_CONFIG.ENDPOINTS.STREAM_QUERY),
      query: getApiUrl(API_CONFIG.ENDPOINTS.QUERY),
      getSessions: getBotUrl(API_CONFIG.ENDPOINTS.GET_ALL_SESSIONS)
    }
  });
};

export default API_CONFIG; 