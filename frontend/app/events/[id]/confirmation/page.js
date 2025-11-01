'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { attendeeAPI, paymentAPI } from '@/lib/api';
import { toast } from 'react-toastify';

export default function Confirmation() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [attendee, setAttendee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    fetchAttendee();
  }, []);

  const fetchAttendee = async () => {
    const attendeeId = searchParams.get('id');
    if (!attendeeId) {
      router.push('/');
      return;
    }

    try {
      const response = await attendeeAPI.getById(attendeeId);
      setAttendee(response.data);
    } catch (error) {
      console.error('Error fetching attendee:', error);
      toast.error('Error loading registration details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!attendee) return;

    setPaymentLoading(true);
    try {
      const orderResponse = await paymentAPI.createOrder({
        attendeeId: attendee.id,
        amount: parseFloat(attendee.event.registrationFee),
      });

      const options = {
        key: orderResponse.data.key,
        amount: orderResponse.data.amount,
        currency: orderResponse.data.currency,
        name: 'Event Management',
        description: `Payment for ${attendee.event.name}`,
        order_id: orderResponse.data.orderId,
        handler: async function (response) {
          try {
            await paymentAPI.verify({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              attendeeId: attendee.id,
            });
            toast.success('Payment successful!');
            fetchAttendee();
          } catch (error) {
            toast.error('Payment verification failed');
          }
        },
        prefill: {
          name: attendee.name,
          email: attendee.email,
          contact: attendee.phone,
        },
        theme: {
          color: '#3b82f6',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Error initiating payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!attendee) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Registration Successful!</h2>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">Event</p>
            <p className="font-semibold">{attendee.event.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Name</p>
            <p className="font-semibold">{attendee.name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p className="font-semibold">{attendee.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <span className={`px-2 py-1 text-xs rounded-full ${
              attendee.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' :
              attendee.approvalStatus === 'rejected' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {attendee.approvalStatus}
            </span>
          </div>
        </div>

        {parseFloat(attendee.event.registrationFee) > 0 && attendee.paymentStatus !== 'paid' && (
          <div className="mb-6 p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-700 mb-2">
              Registration Fee: ₹{attendee.event.registrationFee}
            </p>
            <button
              onClick={handlePayment}
              disabled={paymentLoading}
              className="btn-primary w-full"
            >
              {paymentLoading ? 'Processing...' : 'Pay Now'}
            </button>
          </div>
        )}

        {attendee.paymentStatus === 'paid' && (
          <div className="mb-6 p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-green-700">Payment completed ✓</p>
          </div>
        )}

        <button
          onClick={() => router.push('/')}
          className="btn-secondary w-full"
        >
          Back to Events
        </button>
      </div>

      <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
    </div>
  );
}

