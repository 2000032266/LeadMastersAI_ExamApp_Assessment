import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

// Create axios instance with base URL
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include token in requests
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle token refresh
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If error is 401 and not a retry
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          // No refresh token, logout user
          localStorage.removeItem('access_token');
          window.location.href = '/login';
          return Promise.reject(error);
        }
        
        // Attempt to refresh token
        const response = await axios.post(`${API_URL}/accounts/token/refresh/`, {
          refresh: refreshToken,
        });
        
        // Store new token
        const { access } = response.data;
        localStorage.setItem('access_token', access);
        
        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

// Authentication services
export const authService = {
  // Register new user
  register: (userData) => {
    return axiosInstance.post('/accounts/register/', userData);
  },
  
  // Login user
  login: async (credentials) => {
    const response = await axiosInstance.post('/accounts/token/', credentials);
    const { access, refresh } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    return response;
  },
  
  // Logout user
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  },
  
  // Get user profile
  getProfile: () => {
    return axiosInstance.get('/accounts/profile/');
  },
};

// Exam services
export const examService = {
  // Get all available exams
  getExams: () => {
    return axiosInstance.get('/exams/');
  },
  
  // Start a new exam
  startExam: (examId) => {
    return axiosInstance.post('/exams/start/', { exam: examId });
  },
  
  // Get exam details
  getExamDetails: (userExamId) => {
    return axiosInstance.get(`/exams/${userExamId}/`);
  },
  
  // Get exam questions
  getExamQuestions: (userExamId) => {
    return axiosInstance.get(`/exams/${userExamId}/questions/`);
  },
  
  // Submit answer for a question
  submitAnswer: (userExamId, questionId, optionId) => {
    return axiosInstance.post(`/exams/${userExamId}/submit-answer/`, {
      question_id: questionId,
      option_id: optionId,
    });
  },
  
  // Submit entire exam
  submitExam: (userExamId) => {
    return axiosInstance.put(`/exams/${userExamId}/submit/`);
  },
};

export default axiosInstance;
