import React, { useState, useEffect } from 'react';
import { providerServicesAPI, providerAPI } from '../../services/api';

const ServiceList = ({ userLocation, onServiceSelect }) => {
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [view, setView] = useState('services'); // 'services', 'providers', or 'provider-services'

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [servicesResponse, categoriesResponse, providersResponse] = await Promise.all([
        providerServicesAPI.getAllServices(),
        providerAPI.getAllCategories(),
        providerAPI.getAllProviders()
      ]);
      
      setServices(servicesResponse.data);
      setCategories(categoriesResponse.data);
      setProviders(providersResponse.data);
    } catch (error) {
      console.error('Error loading data:', error);
      alert('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      loadInitialData();
      return;
    }

    try {
      setLoading(true);
      const response = await providerServicesAPI.searchServices(searchTerm);
      setServices(response.data);
      setView('provider-services');
    } catch (error) {
      console.error('Search error:', error);
      alert('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryFilter = async (category) => {
    setSelectedCategory(category);
    
    if (!userLocation) {
      alert('Please set your location first');
      return;
    }

    try {
      setLoading(true);
      const response = await providerAPI.getNearbyByCategory(
        category, 
        userLocation.lat, 
        userLocation.lng,
        10
      );
      
      if (view === 'services') {
        // Convert providers to services format
        const providerServices = response.data.flatMap(item => 
          item.provider.services || []
        );
        setServices(providerServices);
      } else {
        setProviders(response.data.map(item => item.provider));
      }
    } catch (error) {
      console.error('Category filter error:', error);
      alert('Filter failed');
    } finally {
      setLoading(false);
    }
  };

  const handleNearbySearch = async () => {
    if (!userLocation) {
      alert('Please set your location first');
      return;
    }

    try {
      setLoading(true);
      const response = await providerAPI.getNearbyProviders(
        userLocation.lat, 
        userLocation.lng, 
        10
      );
      setProviders(response.data.map(item => item.provider));
      setView('providers');
    } catch (error) {
      console.error('Nearby search error:', error);
      alert('Nearby search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleViewProviderServices = async (providerId) => {
    try {
      setLoading(true);
      const response = await providerServicesAPI.getProviderServices(providerId);
      setServices(response.data);
      setView('provider-services');
    } catch (error) {
      console.error('Failed to load provider services:', error);
      alert('Failed to load provider services');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-primary">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-primary">Find Services</h2>
      
      {/* Search and Filter */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-6">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search services (electrician, plumber, etc.)"
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Search
          </button>
          <button
            onClick={handleNearbySearch}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors"
          >
            📍 Nearby
          </button>
        </div>

        {/* View Toggle */}
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => {
              setView('services');
              loadInitialData();
            }}
            className={`px-4 py-2 rounded-lg ${
              view === 'services' 
                ? 'bg-primary text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            All Services
          </button>
          <button
            onClick={() => {
              setView('providers');
              loadInitialData();
            }}
            className={`px-4 py-2 rounded-lg ${
              view === 'providers' 
                ? 'bg-primary text-white' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
            }`}
          >
            Providers
          </button>
          {view === 'provider-services' && (
            <button
              onClick={() => {
                setView('services');
                loadInitialData();
              }}
              className="px-4 py-2 rounded-lg bg-purple-600 text-white"
            >
              Back to All
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="mt-4">
          <h3 className="font-medium mb-2">Filter by Category:</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                setSelectedCategory('');
                loadInitialData();
              }}
              className={`px-3 py-1 rounded-full text-sm ${
                selectedCategory === '' 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              All
            </button>
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => handleCategoryFilter(category.name)}
                className={`px-3 py-1 rounded-full text-sm ${
                  selectedCategory === category.name
                    ? 'bg-primary text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services View */}
      {view === 'services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <div 
              key={service.id} 
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onServiceSelect(service)}
            >
              <h3 className="text-lg font-semibold text-primary mb-2">
                {service.serviceName}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                {service.description}
              </p>
              <div className="flex justify-between items-center text-sm">
                <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                  {service.provider?.serviceCategory?.name || 'General'}
                </span>
                <span className="font-medium">
                  ₹{service.price || 'Price varies'}
                </span>
              </div>
              {service.provider && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    By: {service.provider.companyName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    {service.provider.location}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Providers View */}
      {view === 'providers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {providers.map(provider => (
            <div 
              key={provider.id} 
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-lg font-semibold text-primary mb-2">
                {provider.companyName}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                {provider.description}
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Category:</span>
                  <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded">
                    {provider.serviceCategory?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Experience:</span>
                  <span>{provider.experienceYears} years</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Rating:</span>
                  <span>⭐ {provider.rating}/5</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Hourly Rate:</span>
                  <span>₹{provider.hourlyRate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Location:</span>
                  <span className="text-right">{provider.location}</span>
                </div>
              </div>
              <button
                onClick={() => handleViewProviderServices(provider.id)}
                className="w-full mt-4 bg-primary text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                View Services
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Provider Services View - THIS WAS MISSING */}
      {view === 'provider-services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map(service => (
            <div 
              key={service.id} 
              className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onServiceSelect(service)}
            >
              <h3 className="text-lg font-semibold text-primary mb-2">
                {service.serviceName}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
                {service.description}
              </p>
              <div className="flex justify-between items-center text-sm mb-2">
                <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 px-2 py-1 rounded">
                  ₹{service.price}
                </span>
                <span className="text-gray-500">
                  {service.durationMinutes} min
                </span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span className={`px-2 py-1 rounded ${
                  service.isActive 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  {service.isActive ? 'Available' : 'Not Available'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {(view === 'services' && services.length === 0) || 
       (view === 'providers' && providers.length === 0) ||
       (view === 'provider-services' && services.length === 0) ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No {view.replace('-', ' ')} found. Try a different search or category.
        </div>
      ) : null}
    </div>
  );
};

export default ServiceList;