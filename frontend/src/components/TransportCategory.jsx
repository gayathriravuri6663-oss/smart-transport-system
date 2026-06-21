import { Bus, Train, Plane, Car, Bike } from 'lucide-react';

const icons = { Bus, Train, Flight: Plane, Car, Bike };
const colors = {
  Bus: 'from-green-500 to-green-600',
  Train: 'from-blue-500 to-blue-600',
  Flight: 'from-purple-500 to-purple-600',
  Car: 'from-orange-500 to-orange-600',
  Bike: 'from-red-500 to-red-600',
};

const TransportCategory = ({ type, count, onClick }) => {
  const Icon = icons[type] || Bus;
  return (
    <button
      onClick={() => onClick?.(type)}
      className={`flex flex-col items-center gap-3 rounded-xl bg-gradient-to-br ${colors[type]} p-6 text-white shadow-lg transition hover:scale-105 hover:shadow-xl`}
    >
      <Icon className="h-10 w-10" />
      <span className="text-lg font-semibold">{type}</span>
      {count !== undefined && <span className="text-sm opacity-80">{count} available</span>}
    </button>
  );
};

export default TransportCategory;
