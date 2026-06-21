import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transportAPI, bookingAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TransportCategory from '../components/TransportCategory';
import TransportCard from '../components/TransportCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, MapPin, Calendar, Users } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({
    transportType: '',
    source: '',
    destination: '',
    travelDate: new Date().toISOString().split('T')[0],
    passengers: 1,
  });

  useEffect(() => {
    const fetch = async () => {
      try {
        const [catRes, bookRes] = await Promise.all([
          transportAPI.getCategories(),
          bookingAPI.getRecent(),
        ]);
        setCategories(catRes.data.data);
        setRecentBookings(bookRes.data.data);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(search).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    navigate(`/search?${params.toString()}`);
  };

  if (loading) return <><Navbar /><LoadingSpinner fullScreen /></>;

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}!</h1>
          <p className="mt-1 text-gray-500">Find and book your next journey</p>
        </div>

        <div className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <Search className="h-5 w-5 text-primary-600" /> Search Transport
          </h2>
          <form onSubmit={handleSearch} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={search.transportType}
              onChange={(e) => setSearch({ ...search, transportType: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none"
            >
              <option value="">All Types</option>
              {['Bus', 'Train', 'Flight', 'Car', 'Bike'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="From"
                value={search.source}
                onChange={(e) => setSearch({ ...search, source: e.target.value })}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm focus:border-primary-500 focus:outline-none"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="To"
                value={search.destination}
                onChange={(e) => setSearch({ ...search, destination: e.target.value })}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm focus:border-primary-500 focus:outline-none"
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={search.travelDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setSearch({ ...search, travelDate: e.target.value })}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm focus:border-primary-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-primary-600 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
            >
              <Search className="h-4 w-4" /> Search
            </button>
          </form>
        </div>

        <div className="mb-10">
          <h2 className="mb-4 text-lg font-semibold">Transport Categories</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {['Bus', 'Train', 'Flight', 'Car', 'Bike'].map((type) => {
              const cat = categories.find((c) => c._id === type);
              return (
                <TransportCategory
                  key={type}
                  type={type}
                  count={cat?.count}
                  onClick={(t) => navigate(`/search?transportType=${t}&travelDate=${search.travelDate}`)}
                />
              );
            })}
          </div>
        </div>

        {recentBookings.length > 0 && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Recent Bookings</h2>
              <Link to="/my-bookings" className="text-sm text-primary-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentBookings.map((b) => (
                <TransportCard key={b._id} transport={b.transportId} />
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default Dashboard;
