'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { eventAPI, attendeeAPI } from '@/lib/api';
import { getFCMToken } from '@/lib/firebase';
import { toast } from 'react-toastify';

export default function EventDetails() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    mode: 'online',
  });

  useEffect(() => {
    fetchEvent();
  }, [params.id]);

  const fetchEvent = async () => {
    try {
      const response = await eventAPI.getById(params.id);
      setEvent(response.data);
    } catch (error) {
      console.error('Error fetching event:', error);
      toast.error('Error loading event details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fcmToken = localStorage.getItem('fcmToken') || await getFCMToken();
      
      const response = await attendeeAPI.create({
        ...formData,
        eventId: event.id,
        fcmToken,
      });

      toast.success('Registration successful!');
      router.push(`/events/${params.id}/confirmation?id=${response.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Event not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => router.back()}
          className="mb-4 text-primary-600 hover:text-primary-700"
        >
          ← Back to Events
        </button>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {event.imageUrl && (
            <img
              src={`http://localhost:5000${event.imageUrl}`}
              alt={event.name}
              className="w-full h-96 object-cover"
            />
          )}
          <div className="p-8">
            <div className="flex items-center justify-between mb-4">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                event.type === 'online' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
              }`}>
                {event.type.toUpperCase()}
              </span>
              <span className="text-2xl font-bold text-primary-600">
                ₹{event.registrationFee}
              </span>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-4">{event.name}</h1>
            <p className="text-gray-700 mb-6 leading-relaxed">{event.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-gray-500">Date</p>
                <p className="font-semibold">{new Date(event.date).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Time</p>
                <p className="font-semibold">{event.time}</p>
              </div>
              {event.venue && (
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Venue</p>
                  <p className="font-semibold">{event.venue}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500">Attendees</p>
                <p className="font-semibold">{event.currentAttendees} / {event.maxAttendees}</p>
              </div>
            </div>

            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary w-full"
                disabled={event.currentAttendees >= event.maxAttendees}
              >
                {event.currentAttendees >= event.maxAttendees ? 'Event Full' : 'Register Now'}
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    className="input-field"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Attendance Mode
                  </label>
                  <select
                    className="input-field"
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                  >
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="btn-primary flex-1">
                    Submit Registration
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

