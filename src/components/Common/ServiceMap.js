import React, { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { providerAPI } from '../../services/api';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const ServiceMap = ({ userLocation, onServiceSelect }) => {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  // FIX: Use useCallback to memoize the function
  const loadNearbyProviders = useCallback(async () => {
    if (!userLocation) return;

    try {
      setLoading(true);
      const response = await providerAPI.getNearbyProviders(
        userLocation.lat,
        userLocation.lng,
        10
      );
      setProviders(response.data);
    } catch (error) {
      console.error('Failed to load providers for map:', error);
    } finally {
      setLoading(false);
    }
  }, [userLocation]); // Add dependencies

  useEffect(() => {
    loadNearbyProviders();
  }, [loadNearbyProviders]); // FIX: Add the memoized function as dependency

  if (!userLocation) {
    return (
      <div className="text-center py-8 text-gray-500">
        Please set your location first to view the map.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-primary">Loading map...</div>
      </div>
    );
  }

  return (
    <div className="h-96 rounded-lg overflow-hidden shadow-lg">
      <MapContainer
        center={[userLocation.lat, userLocation.lng]}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        
        {/* User Location Marker */}
        <Marker position={[userLocation.lat, userLocation.lng]}>
          <Popup>
            <div className="text-center">
              <strong>Your Location</strong>
              <br />
              {userLocation.address}
            </div>
          </Popup>
        </Marker>

        {/* Provider Markers */}
        {providers.map((item) => (
          <Marker 
            key={item.provider.id} 
            position={[item.provider.latitude, item.provider.longitude]}
          >
            <Popup>
              <div className="max-w-xs">
                <h3 className="font-semibold text-primary mb-2">
                  {item.provider.companyName}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {item.provider.description}
                </p>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>Category:</span>
                    <span className="font-medium">{item.provider.serviceCategory?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rating:</span>
                    <span>⭐ {item.provider.rating}/5</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Distance:</span>
                    <span>{item.distance} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Hourly Rate:</span>
                    <span>₹{item.provider.hourlyRate}</span>
                  </div>
                </div>
                <button
                  onClick={() => onServiceSelect({ provider: item.provider })}
                  className="w-full mt-3 bg-primary text-white py-1 px-3 rounded text-sm hover:bg-blue-600 transition-colors"
                >
                  View Services
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default ServiceMap;