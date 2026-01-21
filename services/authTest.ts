// Login API Integration Test
// This file demonstrates the complete auth flow

import { ApiService } from '../services/api';
import { UserProfile, UserRole } from '../types';

/**
 * Test the login API integration
 * Expected Response:
 * {
 *   success: true,
 *   user: { id, name, email, role, marketId, isVerified },
 *   token: "jwt-token-here"
 * }
 */
export const testLoginAPI = async (email: string, password: string) => {
  try {
    console.log('🔐 Testing Login API with:', email);
    
    const response = await ApiService.auth.login({ email, password });
    
    console.log('✅ Login Response:', response.data);
    
    // Verify token and user are stored
    const storedToken = localStorage.getItem('mmis_token');
    const storedUser = localStorage.getItem('mmis_user');
    
    console.log('📦 Stored Token:', storedToken?.substring(0, 20) + '...');
    console.log('👤 Stored User:', storedUser);
    
    return {
      success: true,
      user: response.data.user,
      token: storedToken
    };
  } catch (error: any) {
    console.error('❌ Login Failed:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.message || error.message
    };
  }
};

/**
 * Test getting current user from localStorage
 */
export const testGetCurrentUser = () => {
  const user = ApiService.auth.getCurrentUser();
  console.log('👤 Current User:', user);
  return user;
};

/**
 * Test logout
 */
export const testLogout = () => {
  console.log('🚪 Logging out...');
  ApiService.auth.logout();
};

/**
 * Verify auth setup is correct
 */
export const verifyAuthSetup = () => {
  console.log('🔍 Verifying Auth Setup:');
  
  const hasToken = !!localStorage.getItem('mmis_token');
  const hasUser = !!localStorage.getItem('mmis_user');
  const apiUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000/api';
  
  console.log('✓ Token stored:', hasToken);
  console.log('✓ User stored:', hasUser);
  console.log('✓ API URL:', apiUrl);
  
  return {
    tokenStored: hasToken,
    userStored: hasUser,
    apiUrl: apiUrl
  };
};
