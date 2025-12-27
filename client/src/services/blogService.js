import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create a more robust axios instance with better error handling
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a response interceptor to handle errors more gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log the error for debugging
    console.error('API Error:', error);
    
    // Create a more user-friendly error message
    let errorMessage = 'An unexpected error occurred';
    
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
    } else if (error.request) {
      // The request was made but no response was received
      errorMessage = 'Network error. Please check your connection.';
    } else {
      // Something happened in setting up the request that triggered an Error
      errorMessage = error.message || 'Request setup error';
    }
    
    // Return a more descriptive error
    return Promise.reject({
      ...error,
      userMessage: errorMessage,
      originalError: error
    });
  }
);

const blogService = {
  // Get all posts (including drafts for admin)
  getAllPosts: async (includeDrafts = false) => {
    try {
      const endpoint = includeDrafts ? '/posts/all' : '/posts';
      const response = await api.get(endpoint);
      return response.data;
    } catch (error) {
      console.error('Error in getAllPosts:', error);
      throw error;
    }
  },

  // Get a single post by ID
  getPostById: async (id) => {
    try {
      const response = await api.get(`/posts/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error in getPostById:', error);
      throw error;
    }
  },

  // Create a new post
  createPost: async (post) => {
    try {
      const response = await api.post('/posts', post);
      return response.data;
    } catch (error) {
      console.error('Error in createPost:', error);
      throw error;
    }
  },

  // Update an existing post
  updatePost: async (id, post) => {
    try {
      const response = await api.put(`/posts/${id}`, post);
      return response.data;
    } catch (error) {
      console.error('Error in updatePost:', error);
      throw error;
    }
  },

  // Delete a post
  deletePost: async (id) => {
    try {
      await api.delete(`/posts/${id}`);
      return true;
    } catch (error) {
      console.error('Error in deletePost:', error);
      throw error;
    }
  },

  // Search posts - Updated with better error handling
  searchPosts: async (query) => {
    try {
      if (!query || query.trim() === '') {
        return [];
      }
      
      console.log(`Searching for posts with query: "${query}"`);
      const response = await api.get(`/posts/search?q=${encodeURIComponent(query.trim())}`);
      console.log(`Search results:`, response.data);
      return response.data;
    } catch (error) {
      console.error('Error in searchPosts:', error);
      throw error;
    }
  },

  // Get posts by category
  getPostsByCategory: async (category) => {
    try {
      const response = await api.get(`/posts/category/${encodeURIComponent(category)}`);
      return response.data;
    } catch (error) {
      console.error('Error in getPostsByCategory:', error);
      throw error;
    }
  },

  // Get posts by tag
  getPostsByTag: async (tag) => {
    try {
      const response = await api.get(`/posts/tag/${encodeURIComponent(tag)}`);
      return response.data;
    } catch (error) {
      console.error('Error in getPostsByTag:', error);
      throw error;
    }
  },

  // Get all categories
  getAllCategories: async () => {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      console.error('Error in getAllCategories:', error);
      throw error;
    }
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      console.error('Error in healthCheck:', error);
      throw error;
    }
  },

  // Get all available routes (for debugging)
  getRoutes: async () => {
    try {
      const response = await api.get('/routes');
      return response.data;
    } catch (error) {
      console.error('Error in getRoutes:', error);
      throw error;
    }
  }
};

export default blogService;