import { useEffect, useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingAPI } from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import { CheckCircle, Download, Printer } from 'lucide-react';

const ConfirmationPage = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const printRef = useRef(null);

  useEffect(() => {
    bookingAPI.getById(bookingId).then(({ data }) => {
      setBooking(data.data);
      setLoading(false);
    });
  }, [bookingId]);

  const handleDownload = async () => {
    try {
      const { data } = await bookingAPI.downloadTicket(bookingId);
      const url = window.URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `ticket-${booking.bookingId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      toast.success('Ticket downloaded!');
    } catch {
      toast.error('Failed to download ticket');
    }
  };

  const handlePrint = () => {
    const content = printRef.current.innerHTML;
    const win = window.open('', '_blank');
    win.document.write(`<html><head><title>Ticket - ${booking.bookingId}</title>
      <style>body{font-family:Arial,sans-serif;padding:40px;max-width:600px;margin:0 auto}
      h1{color:#2563eb}table{width:100%;border-collapse:collapse;margin:16px 0}
      td{padding:8px;border:1px solid #ddd}</style></head><body>${content}</body></html>`);
    win.document.close();
    win.print();
  };

  if (loading) return <><Navbar /><LoadingSpinner fullScreen /></>;

  const transport = booking.transportId;

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-6 text-center">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Booking Confirmed!</h1>
          <p className="text-gray-500">Your journey has been booked successfully</p>
        </div>

        <div ref={printRef} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-4 border-b border-gray-200 pb-4 text-center">
            <h2 className="text-xl font-bold text-primary-600">Smart Transport</h2>
            <p className="text-sm text-gray-500">E-Ticket</p>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Booking ID</span>
              <span className="font-semibold">{booking.bookingId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                {booking.status}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment</span>
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                {booking.paymentStatus}
              </span>
            </div>
            <hr />
            <h3 className="font-semibold text-gray-900">Journey Details</h3>
            <div className="flex justify-between">
              <span className="text-gray-500">Transport</span>
              <span>{transport.name} ({transport.transportType})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Route</span>
              <span>{transport.source} → {transport.destination}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Time</span>
              <span>{transport.departureTime} - {transport.arrivalTime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Date</span>
              <span>{new Date(booking.journeyDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-primary-600">₹{booking.totalAmount}</span>
            </div>
            <hr />
            <h3 className="font-semibold text-gray-900">Passengers</h3>
            {booking.passengerDetails.map((p, i) => (
              <div key={i} className="flex justify-between">
                <span>{p.name}</span>
                <span className="text-gray-500">{p.age}y, {p.gender}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white hover:bg-primary-700"
          >
            <Download className="h-4 w-4" /> Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Printer className="h-4 w-4" /> Print Ticket
          </button>
        </div>

        <div className="mt-4 text-center">
          <Link to="/my-bookings" className="text-sm text-primary-600 hover:underline">
            View My Bookings
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ConfirmationPage;
