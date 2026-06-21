import { Link } from 'react-router-dom';
import { Clock, Users, IndianRupee, ArrowRight } from 'lucide-react';

const typeColors = {
  Bus: 'bg-green-100 text-green-700',
  Train: 'bg-blue-100 text-blue-700',
  Flight: 'bg-purple-100 text-purple-700',
  Car: 'bg-orange-100 text-orange-700',
  Bike: 'bg-red-100 text-red-700',
};

const TransportCard = ({ transport, onBook }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex-1">
        <div className="mb-2 flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${typeColors[transport.transportType]}`}>
            {transport.transportType}
          </span>
          <span className="text-sm text-gray-500">{transport.operator}</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{transport.name}</h3>
        <p className="mt-1 text-sm text-gray-600">
          {transport.source} → {transport.destination}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {transport.departureTime} - {transport.arrivalTime} ({transport.duration})
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {transport.availableSeats} seats left
          </span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center text-2xl font-bold text-primary-600">
          <IndianRupee className="h-5 w-5" />
          {transport.price}
        </div>
        {onBook ? (
          <button
            onClick={() => onBook(transport)}
            className="flex items-center gap-1 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
          >
            Book Now <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <Link
            to={`/transport/${transport._id}`}
            className="flex items-center gap-1 rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
          >
            View <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  </div>
);

export default TransportCard;
