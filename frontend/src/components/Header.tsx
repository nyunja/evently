import React, { useState, useEffect } from 'react';
import { Search, MapPin, Menu, Bell, QrCode } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { useUser } from '../context/UserContext';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 500);
  const { user } = useUser();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Clear search whenever the user navigates away from /events
  useEffect(() => {
    if (!location.pathname.startsWith('/events')) {
      setSearchQuery('');
    }
  }, [location.pathname]);

  // Navigate to events with search when the debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(debouncedQuery.trim())}`);
    }
  }, [debouncedQuery, navigate]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-sm rounded-3xl mx-4 mt-4 p-4 lg:p-6 shadow-lg border border-white/20">
      <div className="flex items-center justify-between">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-2xl hover:bg-gray-100/80 transition-colors mr-2"
        >
          <Menu className="w-6 h-6 text-gray-600" />
        </button>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl lg:mx-6">
          <div className="relative group">
            <input
              type="text"
              placeholder="Type to Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-5 pr-12 py-3 lg:py-4 bg-gray-50/80 backdrop-blur-sm rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white/90 transition-all placeholder-gray-500 text-sm lg:text-base"
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors shadow-sm"
            >
              <Search className="w-4 h-4 lg:w-5 h-5" />
            </button>
          </div>
        </form>

        <div className="flex items-center space-x-2 lg:space-x-4 ml-2">
          {user ? (
            <>
              {/* Easy scan button */}
              <div className="hidden xl:flex items-center space-x-2 px-4 py-3 bg-gray-50/80 backdrop-blur-sm rounded-2xl">
                <QrCode className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-600">Easy scan</span>
              </div>
              
              {/* Notification */}
              <button className="relative p-2 lg:p-3 rounded-2xl hover:bg-gray-100/80 transition-colors">
                <Bell className="w-5 h-5 lg:w-6 h-6 text-gray-600" />
                <span className="absolute -top-1 -right-1 w-5 h-5 lg:w-6 lg:h-6 bg-emerald-500 text-white text-[10px] lg:text-xs rounded-full flex items-center justify-center font-semibold shadow-lg">
                  3
                </span>
              </button>

              {/* Profile */}
              <div 
                onClick={() => navigate('/profile')}
                className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
              >
                <span className="text-white font-semibold">{getInitials(user.name)}</span>
              </div>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-sm font-semibold rounded-2xl hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md active:scale-95"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;