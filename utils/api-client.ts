// utils/api-client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { config } from '../config/environment';

/**
 * API Client for making HTTP requests to the API
 */
export class ApiClient {
  private client: AxiosInstance;
  private token: string | null = null;

  /**
   * Constructor for the API client
   * @param baseURL - Base URL for API requests
   * @param timeout - Request timeout in milliseconds
   */
  constructor(
    baseURL: string = config.apiBaseUrl,
    timeout: number = config.timeouts.defaultTimeout
  ) {
    this.client = axios.create({
      baseURL,
      timeout,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
    });

    // Add request interceptor to include authentication token if available
    this.client.interceptors.request.use((config) => {
      if (this.token) {
        config.headers['Authorization'] = `Bearer ${this.token}`;
      }
      return config;
    });
  }

  /**
   * Set the authentication token
   * @param token - Authentication token
   */
  setToken(token: string) {
    this.token = token;
  }

  /**
   * Clear the authentication token
   */
  clearToken() {
    this.token = null;
  }

  /**
   * Make a GET request
   * @param url - URL for the request
   * @param config - Request configuration
   * @returns Promise with the response
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.get<T>(url, config);
  }

  /**
   * Make a POST request
   * @param url - URL for the request
   * @param data - Data to send in the request
   * @param config - Request configuration
   * @returns Promise with the response
   */
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.post<T>(url, data, config);
  }

  /**
   * Make a PUT request
   * @param url - URL for the request
   * @param data - Data to send in the request
   * @param config - Request configuration
   * @returns Promise with the response
   */
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.put<T>(url, data, config);
  }

  /**
   * Make a PATCH request
   * @param url - URL for the request
   * @param data - Data to send in the request
   * @param config - Request configuration
   * @returns Promise with the response
   */
  async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.patch<T>(url, data, config);
  }

  /**
   * Make a DELETE request
   * @param url - URL for the request
   * @param config - Request configuration
   * @returns Promise with the response
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.delete<T>(url, config);
  }

  /**
   * Login to the API and get an authentication token
   * @param username - Username
   * @param password - Password
   * @returns Authentication token
   */
  async login(username: string, password: string): Promise<string> {
    try {
      const response = await this.post<{ token: string }>('/auth/login', {
        username,
        password,
      });
      
      const token = response.data.token;
      this.setToken(token);
      return token;
    } catch (error) {
      console.error('API login failed:', error);
      throw error;
    }
  }
}

// Export a singleton instance of the API client
export const apiClient = new ApiClient();