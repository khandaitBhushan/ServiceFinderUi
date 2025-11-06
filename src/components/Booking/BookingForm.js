import React, { useState } from 'react';
import { bookingsAPI } from '../../services/api';

const BookingForm = ({ service, provider, onBookingSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    userNotes: '',
    serviceAddress: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dateTime = `${formData.date}T${formData.time}:00`;
      
      let response;
      if (service && service.id) {
        // Book with service details
        response = await bookingsAPI.createBookingWithService(
          provider?.id || service.provider?.id,
          service.id,
          dateTime,
          formData.userNotes,
          formData.serviceAddress
        );
      } else {
        // Simple booking (provider only)
        response = await bookingsAPI.createBooking(
          provider?.id || service.provider?.id,
          dateTime
        );
      }

      alert('Booking created successfully!');
      onBookingSuccess(response.data);
    } catch (error) {
      console.error('Booking failed:', error);
      alert('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Set default address to user's location if available
  const today = new Date().toISOString().split('T')[0];
  const minDate = today;

  return (
    <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-6 text-primary">Book Service</h2>
      
      {/* Service/Provider Info */}
      <div className="bg-blue-50 dark:bg-blue-900 p-4 rounded-lg mb-6">
        <h3 className="font-semibold text-lg mb-2">
          {service?.serviceName || provider?.companyName}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
          {service?.description || provider?.description}
        </p>
        {service?.price && (
          <p className="text-sm font-medium">
            Price: ₹{service.price} • Duration: {service.durationMinutes} minutes
          </p>
        )}
        {provider?.hourlyRate && (
          <p className="text-sm font-medium">
            Hourly Rate: ₹{provider.hourlyRate}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
              min={minDate}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Time</label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Service Address</label>
          <input
            type="text"
            name="serviceAddress"
            value={formData.serviceAddress}
            onChange={handleChange}
            required
            placeholder="Enter address where service is needed"
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Additional Notes (Optional)
          </label>
          <textarea
            name="userNotes"
            value={formData.userNotes}
            onChange={handleChange}
            rows="3"
            placeholder="Any specific requirements or notes for the service provider..."
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white py-3 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-primary text-white py-3 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingForm;