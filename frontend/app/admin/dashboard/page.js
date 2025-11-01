'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { reportAPI, eventAPI, attendeeAPI } from '@/lib/api';
import { toast } from 'react-toastify';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
    fetchStats();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await reportAPI.getStats();
      setStats(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        router.push('/admin/login');
      } else {
        toast.error('Error loading dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    router.push('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const barData = {
    labels: ['Total Events', 'Total Attendees', 'Approved', 'Pending'],
    datasets: [
      {
        label: 'Count',
        data: [
          stats.totalEvents,
          stats.totalAttendees,
          stats.approvedAttendees,
          stats.pendingAttendees,
        ],
        backgroundColor: [
          'rgba(59, 130, 246, 0.6)',
          'rgba(16, 185, 129, 0.6)',
          'rgba(34, 197, 94, 0.6)',
          'rgba(251, 191, 36, 0.6)',
        ],
      },
    ],
  };

  const pieData = {
    labels: ['Approved', 'Pending'],
    datasets: [
      {
        data: [stats.approvedAttendees, stats.pendingAttendees],
        backgroundColor: ['rgba(34, 197, 94, 0.6)', 'rgba(251, 191, 36, 0.6)'],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-primary-600">Admin Dashboard</h1>
            <div className="flex gap-4">
              <button onClick={() => router.push('/admin/events')} className="btn-secondary">
                Manage Events
              </button>
              <button onClick={() => router.push('/admin/attendees')} className="btn-secondary">
                Manage Attendees
              </button>
              <button onClick={handleLogout} className="btn-danger">
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500 mb-2">Total Events</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalEvents}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500 mb-2">Total Attendees</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalAttendees}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500 mb-2">Total Revenue</p>
            <p className="text-3xl font-bold text-green-600">₹{stats.totalRevenue}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-sm text-gray-500 mb-2">Upcoming Events</p>
            <p className="text-3xl font-bold text-primary-600">{stats.upcomingEvents}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Statistics</h3>
            <Bar data={barData} />
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Attendee Status</h3>
            <Pie data={pieData} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Reports</h3>
          <div className="flex gap-4">
            <button
              onClick={() => {
                reportAPI.downloadPDF().then((response) => {
                  const url = window.URL.createObjectURL(new Blob([response.data]));
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', 'event-report.pdf');
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                });
              }}
              className="btn-primary"
            >
              Download PDF Report
            </button>
            <button
              onClick={() => {
                reportAPI.downloadCSV().then((response) => {
                  const url = window.URL.createObjectURL(new Blob([response.data]));
                  const link = document.createElement('a');
                  link.href = url;
                  link.setAttribute('download', 'event-report.csv');
                  document.body.appendChild(link);
                  link.click();
                  link.remove();
                });
              }}
              className="btn-secondary"
            >
              Download CSV Report
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

