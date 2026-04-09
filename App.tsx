import React, { useState, useEffect } from 'react';
import { UserProfile } from './types/index';
import { AuthPage } from './components/auth/AuthPage';
import { OnboardingWizard } from './components/onboarding/OnboardingWizard';
import { DashboardLayout } from './components/DashboardLayout';
import { LandingPage } from './components/LandingPage';
import { SetVendorPassword } from './components/SetVendorPassword';
import { ApiService } from './services/api';
import { Loader2 } from 'lucide-react';
import { AdminOnboardingWizard } from './components/onboarding/AdminOnboardingWizard';
import { SocketProvider } from './components/SocketProvider';

export const App = () => {
  const [view, setView] = useState<'LANDING' | 'AUTH' | 'ONBOARDING' | 'DASHBOARD' | 'VERIFYING' | 'VENDOR_PASSWORD_SETUP' | 'ADMIN_ONBOARDING'>('LANDING');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [notification, setNotification] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const init = async () => {
      // 1. Check for Special Token Types
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const tokenType = params.get('tokenType');

      // Check for Vendor Password Setup
      if (tokenType === 'vendor-password-setup' && token) {
        setView('VENDOR_PASSWORD_SETUP');
        return;
      }

      // Check for Admin Onboarding
      if (window.location.pathname.includes('auth/password-setup') && token) {
        setView('ADMIN_ONBOARDING');
        return;
      }

      // 2. Check for Verification Token or Reset Password in URL
      const isResetPath = window.location.pathname.includes('reset-password');

      // If it's a reset path, go to AUTH view immediately
      if (isResetPath && token) {
        setView('AUTH');
        return;
      }

      if (token && !tokenType) {
        setView('VERIFYING');
        try {
          // Verify with Backend
          const response = await ApiService.auth.verifyEmail(token);
          const { user, accessToken } = response.data.data;

          if (user) {
            // Save token FIRST before establishing session
            if (accessToken) {
              localStorage.setItem('mmis_token', accessToken);
            }

            setNotification({ msg: 'Email verified! Automatic login successful.', type: 'success' });

            // Map backend user to frontend UserProfile
            const userProfile: UserProfile = {
              id: user.id,
              name: user.email.split('@')[0],
              email: user.email,
              role: user.role,
              marketId: (user as any).marketId,
              isVerified: true,
              kycStatus: user.kycStatus,
              vendorId: user.vendorId,
              facilities: user.facilities,
              isVendor: user.role === 'Vendor'
            };

            // Establish session
            handleLogin(userProfile);
          } else {
            setNotification({ msg: 'Verification successful. Please login.', type: 'success' });
            setView('AUTH');
          }

          // Clean URL
          window.history.replaceState({}, document.title, "/");
        } catch (error) {
          console.error('Verification failed:', error);
          setNotification({ msg: 'Verification link expired or invalid.', type: 'error' });
          setView('LANDING');
        }
        return;
      }

      // 2. Check for persisted session
      const savedUser = localStorage.getItem('mmis_user');
      const sessionToken = localStorage.getItem('mmis_token');

      if (sessionToken) {
        try {
          // Attempt to refresh user data from server to ensure we have the latest facility info
          const response = await ApiService.auth.getMe();
          if (response.data.success) {
            const apiUser = response.data.data;
            const freshUser: UserProfile = {
              id: apiUser.id,
              name: apiUser.name,
              email: apiUser.email,
              role: apiUser.role as any,
              marketId: apiUser.marketId,
              isVerified: true, // If getMe works, they are verified
              kycStatus: apiUser.kycStatus,
              vendorId: apiUser.vendorId,
              facilities: apiUser.facilities || [],
              isVendor: apiUser.role === 'Vendor' || apiUser.role === 'VENDOR'
            };

            setUser(freshUser);
            localStorage.setItem('mmis_user', JSON.stringify(freshUser));

            const needsOnboarding =
              (freshUser.kycStatus === 'PENDING' && !freshUser.isVerified) ||
              (freshUser.isVendor && (!freshUser.facilities || freshUser.facilities.length === 0));

            setView(needsOnboarding ? 'ONBOARDING' : 'DASHBOARD');
            console.log('✅ Session refreshed from server:', { facilities: freshUser.facilities?.length });
            return; // Exit init since we handled everything
          }
        } catch (error) {
          console.warn('⚠️ Session refresh failed, falling back to local storage', error);
          // If 401, ApiService interceptor will handle logout
        }
      }

      // Fallback to local storage if refresh fails or no network
      if (savedUser && sessionToken) {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);

        // Check if onboarding is needed
        const needsOnboarding =
          (parsedUser.kycStatus === 'PENDING' && !parsedUser.isVerified) ||
          (parsedUser.isVendor && (!parsedUser.facilities || parsedUser.facilities.length === 0));

        setView(needsOnboarding ? 'ONBOARDING' : 'DASHBOARD');
      }
    };

    init();
  }, []);

  const handleLogin = (userData: UserProfile) => {
    setUser(userData);

    // Add vendor flag for specific emails
    const vendorEmails = [''];
    const userWithVendorFlag = {
      ...userData,
      isVendor: userData.isVendor || vendorEmails.includes(userData.email)
    };

    localStorage.setItem('mmis_user', JSON.stringify(userWithVendorFlag));

    // Redirect logic
    const needsOnboarding =
      (userData.kycStatus === 'PENDING' && !userData.isVerified) ||
      (userWithVendorFlag.isVendor && (!userWithVendorFlag.facilities || userWithVendorFlag.facilities.length === 0));

    console.log('🔑 handleLogin - User with flag:', {
      email: userWithVendorFlag.email,
      isVendor: userWithVendorFlag.isVendor,
      facilitiesCount: userWithVendorFlag.facilities?.length || 0
    });
    console.log('🔑 handleLogin - Needs onboarding?', needsOnboarding);

    if (needsOnboarding) {
      setView('ONBOARDING');
    } else {
      setView('DASHBOARD');
    }
  };

  const handleLogout = () => {
    ApiService.auth.logout();
    setUser(null);
    setView('LANDING');
  };

  const handleCompleteOnboarding = (updatedUserData?: UserProfile) => {
    if (user) {
      const finalUser = updatedUserData ? { ...user, ...updatedUserData, isVerified: true } : { ...user, isVerified: true };
      setUser(finalUser);
      localStorage.setItem('mmis_user', JSON.stringify(finalUser));
      setView('DASHBOARD');
    }
  };
  
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
  
      return () => clearTimeout(timer);
    }
  }, [notification]);

  if (view === 'VERIFYING') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Verifying your secure link...</h2>
      </div>
    );
  }

  return (
    <div className="antialiased text-slate-900">
      {notification && (
        <div className={`fixed top-0 left-0 right-0 p-3 text-center text-sm font-bold z-50 ${notification.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
          {notification.msg}
          <button onClick={() => setNotification(null)} className="ml-4 underline opacity-80">Dismiss</button>
        </div>
      )}

      {view === 'LANDING' && (
        <LandingPage onLoginClick={() => setView('AUTH')} />
      )}

      {view === 'AUTH' && (
        <AuthPage
          onSuccess={handleLogin}
        />
      )}

      {view === 'ONBOARDING' && user && (
        <OnboardingWizard
          user={user}
          onComplete={handleCompleteOnboarding}
          onCancel={handleLogout}
        />
      )}

      {view === 'VENDOR_PASSWORD_SETUP' && (
        <SetVendorPassword
          onComplete={() => {
            setNotification({ msg: 'Account activated! Redirecting to login...', type: 'success' });
            setTimeout(() => {
              setView('AUTH');
              window.history.replaceState({}, document.title, "/");
            }, 1000);
            setTimeout(() => {
              setNotification(null);
            }, 3000);
          }}
        />
      )}

      {view === 'ADMIN_ONBOARDING' && (
        <AdminOnboardingWizard
          token={new URLSearchParams(window.location.search).get('token') || ''}
          onComplete={() => {
            setNotification({ msg: 'Account activated! Please login.', type: 'success' });
            setView('AUTH');
            window.history.replaceState({}, document.title, "/");
          }}
          onCancel={handleLogout}
        />
      )}

      {view === 'DASHBOARD' && user && (
        <SocketProvider userId={user.id} marketId={user.marketId}>
          <DashboardLayout
            user={user}
            setUser={setUser}
            onLogout={handleLogout}
          />
        </SocketProvider>
      )}
    </div>
  );
};

export default App;
