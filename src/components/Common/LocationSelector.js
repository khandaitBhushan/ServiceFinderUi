import React, { useState } from 'react';
import { locationAPI } from '../../services/api';

const LocationSelector = ({ onLocationSelect }) => {
  const [manualAddress, setManualAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAutoDetect = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await locationAPI.detect();
      onLocationSelect(response.data);
    } catch (error) {
      setError('Failed to detect location. Please enable location services or enter manually.');
      console.error('Location detection error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    if (!manualAddress.trim()) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await locationAPI.geocode(manualAddress);
      onLocationSelect(response.data);
    } catch (error) {
      setError('Failed to geocode address. Please check the format and try again.');
      console.error('Geocoding error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Auto Detection Section */}
      <div className="text-center">
        <button
          onClick={handleAutoDetect}
          disabled={loading}
          className="bg-primary text-white px-8 py-4 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors text-lg font-medium"
        >
          {loading ? '🔄 Detecting...' : '📍 Detect My Location Automatically'}
        </button>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Uses your device's GPS to find your exact location
        </p>
      </div>

      <div className="flex items-center justify-center">
        <div className="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
        <span className="mx-4 text-gray-500 dark:text-gray-400 font-medium">OR</span>
        <div className="flex-1 border-t border-gray-300 dark:border-gray-600"></div>
      </div>

      {/* Manual Input Section */}
      <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4 text-center">Enter Address Manually</h3>
        
        <form onSubmit={handleManualSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
              Your Address:
            </label>
            <input
              type="text"
              value={manualAddress}
              onChange={(e) => {
                setManualAddress(e.target.value);
                setError('');
              }}
              placeholder="e.g., 123 Main Street, New York, NY 10001"
              className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Format: Street Address, City, State, ZIP Code
            </p>
          </div>
          
          <button
            type="submit"
            disabled={loading || !manualAddress.trim()}
            className="w-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white px-6 py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 transition-colors font-medium"
          >
            {loading ? '📍 Locating...' : 'Use This Address'}
          </button>
        </form>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900 border border-red-200 dark:border-red-700 rounded-lg p-4">
          <p className="text-red-700 dark:text-red-200 text-sm">{error}</p>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
          Why do we need your location?
        </h4>
        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
          <li>• Find service providers near you</li>
          <li>• Show accurate distances and travel times</li>
          <li>• Display your location on the map</li>
          <li>• Get the most relevant search results</li>
        </ul>
      </div>
    </div>
  );
};

export default LocationSelector;