import { Bus } from 'lucide-react';

const Footer = () => (
  <footer className="mt-auto border-t border-gray-200 bg-white py-8">
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-between">
        <div className="flex items-center gap-2 text-primary-600">
          <Bus className="h-5 w-5" />
          <span className="font-semibold">Smart Transport</span>
        </div>
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Smart Transport. Multi-Transport Booking System.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
