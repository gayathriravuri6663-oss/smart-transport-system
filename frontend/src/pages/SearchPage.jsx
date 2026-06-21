import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { transportAPI } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import TransportCard from '../components/TransportCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Search, SlidersHorizontal } from 'lucide-react';

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    transportType: params.get('transportType') || '',
    source: params.get('source') || '',
    destination: params.get('destination') || '',
    travelDate: params.get('travelDate') || new Date().toISOString().split('T')[0],
    passengers: params.get('passengers') || 1,
    sortBy: params.get('sortBy') || 'price',
    page: 1,
  });

  useEffect(() => {
    const search = async () => {
      setLoading(true);
      try {
        const { data } = await transportAPI.search(filters);
        setTransports(data.data);
        setPagination(data.pagination);
      } catch {
        setTransports([]);
      } finally {
        setLoading(false);
      }
    };
    search();
  }, [filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && k !== 'page') newParams.set(k, v);
    });
    setParams(newParams);
  };

  const handleBook = (transport) => {
    navigate(`/booking/${transport._id}?passengers=${filters.passengers}`);
  };

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Search Transport</h1>

        <form onSubmit={handleSearch} className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <select
              value={filters.transportType}
              onChange={(e) => handleFilterChange('transportType', e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">All Types</option>
              {['Bus', 'Train', 'Flight', 'Car', 'Bike'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Source"
              value={filters.source}
              onChange={(e) => handleFilterChange('source', e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Destination"
              value={filters.destination}
              onChange={(e) => handleFilterChange('destination', e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={filters.travelDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => handleFilterChange('travelDate', e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min="1"
              max="10"
              value={filters.passengers}
              onChange={(e) => handleFilterChange('passengers', e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
              placeholder="Passengers"
            />
            <button type="submit" className="flex items-center justify-center gap-1 rounded-lg bg-primary-600 py-2 text-sm font-semibold text-white hover:bg-primary-700">
              <Search className="h-4 w-4" /> Search
            </button>
          </div>
        </form>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {pagination.total || 0} results found
          </p>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-gray-400" />
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
            >
              <option value="price">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="duration">Duration</option>
              <option value="departure">Departure Time</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : transports.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
            <p className="text-gray-500">No transports found. Try different search criteria.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {transports.map((t) => (
              <TransportCard key={t._id} transport={t} onBook={handleBook} />
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setFilters((prev) => ({ ...prev, page: p }))}
                className={`rounded-lg px-3 py-1.5 text-sm ${
                  p === pagination.page
                    ? 'bg-primary-600 text-white'
                    : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default SearchPage;
