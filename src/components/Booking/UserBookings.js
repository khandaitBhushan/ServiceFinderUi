import React, { useState, useEffect } from 'react';
import { bookingsAPI } from '../../services/api';

const UserBookings = ({ onBack }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserBookings();
  }, []);

  const loadUserBookings = async () => {
    try {
      const response = await bookingsAPI.getUserBookings();
      setBookings(response.data);
    } catch (error) {
      console.error('Failed to load bookings:', error);
      alert('Failed to load your bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await bookingsAPI.cancelBooking(bookingId);
      alert('Booking cancelled successfully!');
      loadUserBookings();
    } catch (error) {
      console.error('Failed to cancel booking:', error);
      alert('Failed to cancel booking');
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

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-primary">Loading your bookings...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <div className="flex items-center mb-6">
        <button
          onClick={onBack}
          className="mr-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
        >
          ← Back
        </button>
        <h2 className="text-2xl font-bold text-primary">My Bookings</h2>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          <p className="text-lg mb-2">No bookings yet</p>
          <p className="text-sm">Book a service to see your appointments here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(booking => (
            <div key={booking.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">
                    {booking.service?.serviceName || 'General Service'}
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-500">Date & Time:</span>
                      <span className="ml-2 font-medium">
                        {new Date(booking.date).toLocaleString()}
                      </span>
                    </div>
                    
                    <div>
                      <span className="text-gray-500">Status:</span>
                      <span className={`ml-2 px-2 py-1 rounded text-xs ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </div>

                    {booking.finalPrice && (
                      <div>
                        <span className="text-gray-500">Price:</span>
                        <span className="ml-2 font-medium">₹{booking.finalPrice}</span>
                      </div>
                    )}

                    {booking.durationMinutes && (
                      <div>
                        <span className="text-gray-500">Duration:</span>
                        <span className="ml-2">{booking.durationMinutes} minutes</span>
                      </div>
                    )}
                  </div>

                  {booking.serviceAddress && (
                    <div className="mt-2">
                      <span className="text-gray-500 text-sm">Address:</span>
                      <p className="text-sm">{booking.serviceAddress}</p>
                    </div>
                  )}

                  {booking.userNotes && (
                    <div className="mt-2">
                      <span className="text-gray-500 text-sm">Notes:</span>
                      <p className="text-sm">{booking.userNotes}</p>
                    </div>
                  )}

                  {booking.service?.description && (
                    <div className="mt-2">
                      <span className="text-gray-500 text-sm">Service Description:</span>
                      <p className="text-sm">{booking.service.description}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                {(booking.status === 'PENDING' || booking.status === 'CONFIRMED') && (
                  <button
                    onClick={() => handleCancelBooking(booking.id)}
                    className="bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                  >
                    Cancel Booking
                  </button>
                )}
                
                {booking.status === 'COMPLETED' && (
                  <button
                    disabled
                    className="bg-gray-400 text-white px-4 py-2 rounded text-sm cursor-not-allowed"
                  >
                    Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserBookings;