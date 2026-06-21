import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Users, Ticket, IndianRupee, TrendingUp } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend,
} from 'recharts';

const COLORS = ['#2563eb', '#16a34a', '#9333ea', '#ea580c', '#dc2626'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAnalytics().then(({ data }) => {
      setAnalytics(data.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <><Navbar /><LoadingSpinner fullScreen /></>;

  const cards = [
    { label: 'Total Users', value: analytics?.totalUsers, icon: Users, color: 'bg-blue-500' },
    { label: 'Total Bookings', value: analytics?.totalBookings, icon: Ticket, color: 'bg-green-500' },
    { label: 'Revenue', value: `₹${analytics?.revenue?.toLocaleString()}`, icon: IndianRupee, color: 'bg-purple-500' },
    { label: 'Most Booked', value: analytics?.mostBookedTransport, icon: TrendingUp, color: 'bg-orange-500' },
  ];

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Admin Dashboard</h1>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <div key={c.label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{c.label}</p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{c.value}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${c.color} text-white`}>
                  <c.icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">Monthly Bookings & Revenue</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analytics?.monthlyStats || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="bookings" fill="#2563eb" name="Bookings" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revenue" fill="#16a34a" name="Revenue (₹)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">Transport Type Breakdown</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analytics?.transportTypeBreakdown || []}
                  dataKey="count"
                  nameKey="_id"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ _id, count }) => `${_id}: ${count}`}
                >
                  {(analytics?.transportTypeBreakdown || []).map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="col-span-full rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 font-semibold text-gray-900">Revenue Trend</h2>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={analytics?.monthlyStats || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#9333ea" strokeWidth={2} name="Revenue (₹)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default AdminDashboard;
