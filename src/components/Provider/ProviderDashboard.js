import React, { useState, useEffect } from 'react';
import { providerServicesAPI, bookingsAPI } from '../../services/api';
import AddServiceForm from './AddServiceForm';

const ProviderDashboard = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState('services');
  const [myServices, setMyServices] = useState([]);
  const [providerBookings, setProviderBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadMyServices();
    loadProviderBookings();
  }, []);

  const loadMyServices = async () => {
    try {
      setLoading(true);
      const response = await providerServicesAPI.getMyServices();
      setMyServices(response.data);
    } catch (error) {
      console.error('Failed to load services:', error);
      alert('Failed to load your services');
    } finally {
      setLoading(false);
    }
  };

  const loadProviderBookings = async () => {
    try {
      const response = await bookingsAPI.getProviderBookings();
      setProviderBookings(response.data);
    } catch (error) {
      console.error('Failed to load bookings:', error);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await bookingsAPI.updateBookingStatus(bookingId, status);
      alert(`Booking ${status.toLowerCase()} successfully!`);
      loadProviderBookings();
    } catch (error) {
      console.error('Failed to update booking:', error);
      alert('Failed to update booking status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'CONFIRMED': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'COMPLETED': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'REJECTED': 
      case 'CANCELLED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="mr-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          ← Back
        </button>
        <h2 className="text-2xl font-bold text-primary">Provider Dashboard</h2>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'services'
              ? 'border-b-2 border-primary text-primary'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          My Services
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'bookings'
              ? 'border-b-2 border-primary text-primary'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          Booking Requests ({providerBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('add-service')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'add-service'
              ? 'border-b-2 border-primary text-primary'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          Add Service
        </button>
      </div>

      {/* Services Tab */}
      {activeTab === 'services' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">My Services</h3>
            <button
              onClick={() => setActiveTab('add-service')}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Add New Service
            </button>
          </div>

          {loading ? (
            <div className="text-center py-8">Loading services...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myServices.map(service => (
                <div key={service.id} className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600">
                  <h4 className="font-semibold text-primary mb-2">{service.serviceName}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {service.description}
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Price:</span>
                      <span className="font-semibold">₹{service.price}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Duration:</span>
                      <span>{service.durationMinutes} minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Status:</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        service.isActive 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}>
                        {service.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {myServices.length === 0 && !loading && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No services added yet. <button
                onClick={() => setActiveTab('add-service')}
                className="text-primary hover:underline"
              >
                Add your first service
              </button>
            </div>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Booking Requests</h3>
          
          {providerBookings.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No booking requests yet.
            </div>
          ) : (
            <div className="space-y-4">
              {providerBookings.map(booking => (
                <div key={booking.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-white dark:bg-gray-800">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold text-lg mb-2">
                        {booking.service?.serviceName || 'General Service'}
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm mb-2">
                        <div>
                          <span className="text-gray-500">Date & Time:</span>
                          <span className="ml-2 font-medium">
                            {new Date(booking.date).toLocaleString()}
                          </span>
                        </div>
                        
                        <div>
                          <span className="text-gray-500">Customer Notes:</span>
                          <span className="ml-2">{booking.userNotes || 'No notes'}</span>
                        </div>

                        {booking.finalPrice && (
                          <div>
                            <span className="text-gray-500">Price:</span>
                            <span className="ml-2 font-medium">₹{booking.finalPrice}</span>
                          </div>
                        )}

                        {booking.serviceAddress && (
                          <div>
                            <span className="text-gray-500">Address:</span>
                            <span className="ml-2">{booking.serviceAddress}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded text-sm font-medium ${getStatusColor(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                    {booking.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'CONFIRMED')}
                          className="bg-green-600 text-white px-4 py-2 rounded text-sm hover:bg-green-700 transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'REJECTED')}
                          className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    
                    {booking.status === 'CONFIRMED' && (
                      <>
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'COMPLETED')}
                          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
                        >
                          Mark Completed
                        </button>
                        <button
                          onClick={() => handleUpdateBookingStatus(booking.id, 'CANCELLED')}
                          className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    
                    {(booking.status === 'COMPLETED' || booking.status === 'REJECTED' || booking.status === 'CANCELLED') && (
                      <span className="text-sm text-gray-500">
                        No actions available
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Service Tab */}
      {activeTab === 'add-service' && (
        <AddServiceForm 
          onServiceAdded={() => {
            setActiveTab('services');
            loadMyServices();
          }}
          onCancel={() => setActiveTab('services')}
        />
      )}
    </div>
  );
};

export default ProviderDashboard;