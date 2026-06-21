import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { transportAPI, bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import { Plus, Trash2, User } from 'lucide-react';

const emptyPassenger = { name: '', age: '', gender: 'Male', phone: '' };

const BookingPage = () => {
  const { transportId } = useParams();
  const [searchParams] = useSearchParams();
  const passengerCount = parseInt(searchParams.get('passengers') || '1');
  const navigate = useNavigate();
  const [transport, setTransport] = useState(null);
  const [passengers, setPassengers] = useState(
    Array.from({ length: passengerCount }, () => ({ ...emptyPassenger }))
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    transportAPI.getById(transportId).then(({ data }) => {
      setTransport(data.data);
      setLoading(false);
    }).catch(() => {
      toast.error('Transport not found');
      navigate('/search');
    });
  }, [transportId]);

  const updatePassenger = (index, field, value) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const addPassenger = () => {
    if (passengers.length < transport.availableSeats) {
      setPassengers([...passengers, { ...emptyPassenger }]);
    }
  };

  const removePassenger = (index) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (const p of passengers) {
      if (!p.name || !p.age || !p.phone) {
        toast.error('Please fill all passenger details');
        return;
      }
    }
    setSubmitting(true);
    try {
      const { data } = await bookingAPI.create({
        transportId,
        passengerDetails: passengers.map((p) => ({ ...p, age: parseInt(p.age) })),
        journeyDate: transport.travelDate,
      });
      toast.success('Booking created! Proceed to payment.');
      navigate(`/payment/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <><Navbar /><LoadingSpinner fullScreen /></>;

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Passenger Details</h1>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-900">{transport.name} ({transport.transportType})</h2>
          <p className="text-sm text-gray-500">{transport.source} → {transport.destination}</p>
          <p className="mt-1 text-sm text-gray-500">
            {transport.departureTime} - {transport.arrivalTime} | ₹{transport.price} per person
          </p>
          <p className="mt-2 text-lg font-bold text-primary-600">
            Total: ₹{transport.price * passengers.length}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {passengers.map((p, i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-semibold">
                  <User className="h-4 w-4 text-primary-600" /> Passenger {i + 1}
                </h3>
                {passengers.length > 1 && (
                  <button type="button" onClick={() => removePassenger(i)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={p.name}
                  onChange={(e) => updatePassenger(i, 'name', e.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  placeholder="Age"
                  required
                  min="1"
                  max="120"
                  value={p.age}
                  onChange={(e) => updatePassenger(i, 'age', e.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <select
                  value={p.gender}
                  onChange={(e) => updatePassenger(i, 'gender', e.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  type="tel"
                  placeholder="Phone Number"
                  required
                  value={p.phone}
                  onChange={(e) => updatePassenger(i, 'phone', e.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          ))}

          {passengers.length < transport.availableSeats && (
            <button
              type="button"
              onClick={addPassenger}
              className="flex items-center gap-2 text-sm font-medium text-primary-600 hover:underline"
            >
              <Plus className="h-4 w-4" /> Add Passenger
            </button>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50"
          >
            {submitting ? 'Processing...' : 'Proceed to Payment'}
          </button>
        </form>
      </div>
      <Footer />
    </>
  );
};

export default BookingPage;
