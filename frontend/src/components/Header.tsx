import React from 'react';
import { Search, MapPin, Menu, Bell, QrCode } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  return (
    <header className="bg-white/80 backdrop-blur-sm rounded-3xl mx-4 mt-4 p-6 shadow-lg border border-white/20">
      <div className="flex items-center justify-between">
        {/* Mobile menu button */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-3 rounded-2xl hover:bg-gray-100/80 transition-colors"
        >
          <Menu className="w-6 h-6 text-gray-600" />
        </button>

        {/* Search Bar */}
        <div className="flex-1 max-w-2xl mx-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Type to Search..."
              className="w-full pl-12 pr-4 py-4 bg-gray-50/80 backdrop-blur-sm rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white/90 transition-all placeholder-gray-500"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Easy scan button */}
          <div className="hidden md:flex items-center space-x-2 px-4 py-3 bg-gray-50/80 backdrop-blur-sm rounded-2xl">
            <QrCode className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-600">Easy scan by phone</span>
          </div>
          
          {/* Location */}
          <div className="hidden lg:flex items-center space-x-2 text-gray-600">
            <MapPin className="w-5 h-5" />
            <span className="text-sm font-medium">New York, NY</span>
          </div>
          
          {/* Notification */}
          <button className="relative p-3 rounded-2xl hover:bg-gray-100/80 transition-colors">
            <Bell className="w-6 h-6 text-gray-600" />
            <span className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 text-white text-xs rounded-full flex items-center justify-center font-semibold shadow-lg">
              3
            </span>
          </button>

          {/* Profile */}
          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-semibold">N</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;