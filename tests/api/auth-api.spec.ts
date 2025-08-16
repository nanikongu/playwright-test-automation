// tests/api/auth-api.spec.ts
import { test, expect } from '@playwright/test';
import { apiClient } from '../../utils/api-client';
import { Reporting } from '../../utils/reporting';
import { config } from '../../config/environment';

test.describe('Authentication API Tests', () => {
  // Before each test, log the test start
  test.beforeEach(({}, testInfo) => {
    Reporting.logTestStart(testInfo);
    apiClient.clearToken(); // Clear any existing tokens
  });

  // After each test, log the test end
  test.afterEach(async ({}, testInfo) => {
    const result = await testInfo;
    Reporting.logTestEnd(testInfo);
  });

  test('should successfully authenticate with valid credentials', async () => {
    Reporting.logStep('Attempting API login with valid credentials');
    
    try {
      const response = await apiClient.post('/auth/validate', {
        username: config.credentials.admin.username,
        password: config.credentials.admin.password,
      });
      
      Reporting.logStep('Verifying API response');
      expect(response.status).toBe(200);
      expect(response.data).toBeDefined();
      // Assuming the API returns a success status or token
      expect(response.data.success).toBeTruthy();
      
      Reporting.logInfo('API authentication successful');
    } catch (error: any) {
      // If this specific API endpoint doesn't exist in the sample OrangeHRM, 
      // this is a placeholder to show how API tests would be structured
      if (error.response && error.response.status === 404) {
        Reporting.logWarning('API endpoint not found - this is expected for the demo site');
        test.skip(true, 'API endpoint not available in demo site');
      } else {
        throw error;
      }
    }
  });

  test('should reject authentication with invalid credentials', async () => {
    Reporting.logStep('Attempting API login with invalid credentials');
    
    try {
      const response = await apiClient.post('/auth/validate', {
        username: 'invalid_user',
        password: 'invalid_password',
      }, { validateStatus: status => true }); // Don't throw on 4xx errors
      
      Reporting.logStep('Verifying API response for failed authentication');
      expect(response.status).toBe(401); // Unauthorized
      expect(response.data).toBeDefined();
      expect(response.data.error).toBeDefined();
      
      Reporting.logInfo('API correctly rejected invalid credentials');
    } catch (error: any) {
      // If this specific API endpoint doesn't exist in the sample OrangeHRM
      if (error.response && error.response.status === 404) {
        Reporting.logWarning('API endpoint not found - this is expected for the demo site');
        test.skip(true, 'API endpoint not available in demo site');
      } else {
        throw error;
      }
    }
  });

  test('should fetch user data after authentication', async () => {
    Reporting.logStep('Authenticating with the API');
    
    try {
      // First authenticate
      const authResponse = await apiClient.post('/auth/validate', {
        username: config.credentials.admin.username,
        password: config.credentials.admin.password,
      });
      
      // Extract token from response
      const token = authResponse.data.token || '';
      apiClient.setToken(token);
      
      Reporting.logStep('Fetching user data with the authentication token');
      const userDataResponse = await apiClient.get('/api/v2/admin/users');
      
      Reporting.logStep('Verifying user data response');
      expect(userDataResponse.status).toBe(200);
      expect(userDataResponse.data).toBeDefined();
      expect(Array.isArray(userDataResponse.data.data)).toBeTruthy();
      
      Reporting.logInfo('Successfully fetched user data after authentication');
    } catch (error: any) {
      // If these API endpoints don't exist in the sample OrangeHRM
      if (error.response && error.response.status === 404) {
        Reporting.logWarning('API endpoint not found - this is expected for the demo site');
        test.skip(true, 'API endpoint not available in demo site');
      } else {
        throw error;
      }
    }
  });

  test('should not allow access to protected endpoints without authentication', async () => {
    Reporting.logStep('Attempting to access protected endpoint without authentication');
    
    try {
      const response = await apiClient.get('/api/v2/admin/users', {
        validateStatus: status => true, // Don't throw on 4xx errors
      });
      
      Reporting.logStep('Verifying API response for unauthorized access');
      expect(response.status).toBe(401); // Unauthorized
      expect(response.data.error).toBeDefined();
      
      Reporting.logInfo('API correctly denied access to protected endpoint');
    } catch (error: any) {
      // If this specific API endpoint doesn't exist in the sample OrangeHRM
      if (error.response && error.response.status === 404) {
        Reporting.logWarning('API endpoint not found - this is expected for the demo site');
        test.skip(true, 'API endpoint not available in demo site');
      } else {
        throw error;
      }
    }
  });
});