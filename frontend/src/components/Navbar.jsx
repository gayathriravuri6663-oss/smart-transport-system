import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bus, LogOut, User, LayoutDashboard, Settings, Ticket } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary-600">
          <Bus className="h-7 w-7" />
          <span>Smart Transport</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          {user ? (
            <>
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              {isAdmin && (
                <>
                  <Link
                    to="/admin/transports"
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <Bus className="h-4 w-4" />
                    <span className="hidden sm:inline">Transports</span>
                  </Link>
                  <Link
                    to="/admin/bookings"
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <Ticket className="h-4 w-4" />
                    <span className="hidden sm:inline">Bookings</span>
                  </Link>
                </>
              )}
              {!isAdmin && (
                <>
                  <Link
                    to="/search"
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <Bus className="h-4 w-4" />
                    <span className="hidden sm:inline">Search</span>
                  </Link>
                  <Link
                    to="/my-bookings"
                    className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                  >
                    <Ticket className="h-4 w-4" />
                    <span className="hidden sm:inline">Bookings</span>
                  </Link>
                </>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
