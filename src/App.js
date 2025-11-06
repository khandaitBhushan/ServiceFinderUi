import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './contexts/ThemeContext';
import ThemeToggle from './components/Common/ThemeToggle';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import LocationSelector from './components/Common/LocationSelector';
import ServiceList from './components/User/ServiceList';
import UserProfile from './components/User/UserProfile';
import ProviderRegistration from './components/Provider/ProviderRegistration';
import ProviderDashboard from './components/Provider/ProviderDashboard';
import BookingForm from './components/Booking/BookingForm';
import UserBookings from './components/Booking/UserBookings';
import ServiceMap from './components/Common/ServiceMap';
import { userAPI, testConnection } from './services/api';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('auth');
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    // FIX: Check if user exists in localStorage before parsing
    const savedUser = localStorage.getItem('user');
    if (savedUser && savedUser !== 'undefined') {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        loadUserProfile();
        setCurrentView('location');
      } catch (error) {
        console.error('Error parsing user data:', error);
        // Clear invalid data
        localStorage.removeItem('user');
        localStorage.removeItem('token');
      }
    }
    testConnection();
  }, []);

  const loadUserProfile = async () => {
    try {
      const response = await userAPI.getCurrentUser();
      setUserProfile(response.data);
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  };

  const handleLoginSuccess = async (userData) => {
    // FIX: Ensure we're storing valid data
    const userToStore = {
      email: userData.email,
      role: userData.role,
      name: userData.name || userData.email
    };
    
    localStorage.setItem('user', JSON.stringify(userToStore));
    setUser(userToStore);
    await loadUserProfile();
    setCurrentView('location');
  };

  const handleRegisterSuccess = async (userData) => {
    // FIX: Ensure we're storing valid data
    const userToStore = {
      email: userData.email,
      role: userData.role,
      name: userData.name || userData.email
    };
    
    localStorage.setItem('user', JSON.stringify(userToStore));
    setUser(userToStore);
    
    if (userData.role === 'PROVIDER') {
      setCurrentView('provider-registration');
    } else {
      await loadUserProfile();
      setCurrentView('location');
    }
  };

  const handleLocationSelect = (location) => {
    setUserLocation(location);
    setCurrentView('services');
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setCurrentView('booking-form');
  };

  const handleProfileUpdate = async () => {
    await loadUserProfile();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setUserProfile(null);
    setUserLocation(null);
    setSelectedService(null);
    setCurrentView('auth');
    setAuthMode('login');
    setShowMap(false);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'auth':
        return authMode === 'login' ? (
          <Login 
            onSwitchToRegister={() => setAuthMode('register')}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : (
          <Register 
            onSwitchToLogin={() => setAuthMode('login')}
            onRegisterSuccess={handleRegisterSuccess}
          />
        );

      case 'location':
        return (
          <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-center mb-6 text-primary">
              Set Your Location
            </h2>
            <p className="text-center mb-6 text-gray-600 dark:text-gray-400">
              Choose how you'd like to set your location to find nearby services.
            </p>
            <LocationSelector onLocationSelect={handleLocationSelect} />
          </div>
        );

      case 'services':
        return (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-primary">Find Services</h2>
              <button
                onClick={() => setShowMap(!showMap)}
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                {showMap ? '📋 Show List' : '🗺️ Show Map'}
              </button>
            </div>
            
            {showMap ? (
              <ServiceMap 
                userLocation={userLocation}
                onServiceSelect={handleServiceSelect}
              />
            ) : (
              <ServiceList 
                userLocation={userLocation}
                onServiceSelect={handleServiceSelect}
              />
            )}
          </div>
        );

      case 'profile':
        return (
          <UserProfile 
            user={userProfile}
            onUpdate={handleProfileUpdate}
            onBack={() => setCurrentView('services')}
          />
        );

      case 'provider-registration':
        return (
          <ProviderRegistration 
            onComplete={() => {
              setCurrentView('location');
            }}
            onBack={() => {
              handleLogout();
              setAuthMode('login');
            }}
          />
        );

      case 'provider-dashboard':
        return (
          <ProviderDashboard 
            onBack={() => setCurrentView('services')}
          />
        );

      case 'booking-form':
        return (
          <BookingForm 
            service={selectedService}
            provider={selectedService?.provider}
            onBookingSuccess={(booking) => {
              setCurrentView('user-bookings');
            }}
            onCancel={() => setCurrentView('services')}
          />
        );

      case 'user-bookings':
        return (
          <UserBookings 
            onBack={() => setCurrentView('services')}
          />
        );

      default:
        return (
          <div className="text-center py-8">
            <h2 className="text-2xl font-bold text-primary mb-4">Welcome to ServiceFinder</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Please login or register to continue.
            </p>
          </div>
        );
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary">ServiceFinder</h1>
            <div className="flex items-center space-x-4">
              {user && (
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    {userProfile?.name || user.email} ({user.role})
                  </span>
                  <button
                    onClick={() => setCurrentView('profile')}
                    className="text-primary hover:underline text-sm"
                  >
                    Profile
                  </button>
                  <button
                    onClick={() => setCurrentView('user-bookings')}
                    className="text-primary hover:underline text-sm"
                  >
                    My Bookings
                  </button>
                  {user.role === 'PROVIDER' && (
                    <button
                      onClick={() => setCurrentView('provider-dashboard')}
                      className="text-primary hover:underline text-sm"
                    >
                      Dashboard
                    </button>
                  )}
                </div>
              )}
              <ThemeToggle />
              {user && (
                <button
                  onClick={handleLogout}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {renderContent()}
        </main>
      </div>
    </ThemeProvider>
  );
}

export default App;