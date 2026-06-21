import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import { CreditCard, Smartphone, Building2, Wallet } from 'lucide-react';

const paymentMethods = [
  { id: 'UPI', label: 'UPI', icon: Smartphone, fields: ['upiId'] },
  { id: 'Debit Card', label: 'Debit Card', icon: CreditCard, fields: ['cardNumber', 'expiry', 'cvv'] },
  { id: 'Credit Card', label: 'Credit Card', icon: Wallet, fields: ['cardNumber', 'expiry', 'cvv'] },
  { id: 'Net Banking', label: 'Net Banking', icon: Building2, fields: ['bankName'] },
];

const PaymentPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState('UPI');
  const [details, setDetails] = useState({});
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    bookingAPI.getById(bookingId).then(({ data }) => {
      setBooking(data.data);
      setLoading(false);
    }).catch(() => {
      toast.error('Booking not found');
      navigate('/my-bookings');
    });
  }, [bookingId]);

  const handlePay = async (e) => {
    e.preventDefault();
    setPaying(true);
    try {
      await new Promise((r) => setTimeout(r, 1500));
      const { data } = await bookingAPI.pay(bookingId, {
        paymentMethod: method,
        paymentDetails: details,
      });
      toast.success('Payment successful!');
      navigate(`/confirmation/${data.data.booking._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <><Navbar /><LoadingSpinner fullScreen /></>;

  const selected = paymentMethods.find((m) => m.id === method);

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Payment</h1>

        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Amount to Pay</p>
          <p className="text-3xl font-bold text-primary-600">₹{booking.totalAmount}</p>
          <p className="mt-1 text-sm text-gray-500">
            {booking.passengerCount} passenger(s) | Booking: {booking.bookingId}
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {paymentMethods.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => { setMethod(m.id); setDetails({}); }}
              className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition ${
                method === m.id
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <m.icon className="h-6 w-6" />
              <span className="text-xs font-medium">{m.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handlePay} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold">{selected.label} Details</h2>
          <div className="space-y-3">
            {method === 'UPI' && (
              <input
                type="text"
                placeholder="UPI ID (e.g. name@upi)"
                required
                value={details.upiId || ''}
                onChange={(e) => setDetails({ upiId: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
              />
            )}
            {(method === 'Debit Card' || method === 'Credit Card') && (
              <>
                <input
                  type="text"
                  placeholder="Card Number"
                  required
                  maxLength="16"
                  value={details.cardNumber || ''}
                  onChange={(e) => setDetails({ ...details, cardNumber: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="MM/YY"
                    required
                    value={details.expiry || ''}
                    onChange={(e) => setDetails({ ...details, expiry: e.target.value })}
                    className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="CVV"
                    required
                    maxLength="3"
                    value={details.cvv || ''}
                    onChange={(e) => setDetails({ ...details, cvv: e.target.value })}
                    className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </>
            )}
            {method === 'Net Banking' && (
              <select
                required
                value={details.bankName || ''}
                onChange={(e) => setDetails({ bankName: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm"
              >
                <option value="">Select Bank</option>
                {['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            )}
          </div>
          <button
            type="submit"
            disabled={paying}
            className="mt-6 w-full rounded-xl bg-green-600 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
          >
            {paying ? 'Processing Payment...' : `Pay ₹${booking.totalAmount}`}
          </button>
        </form>
      </div>
      <Footer />
    </>
  );
};

export default PaymentPage;
