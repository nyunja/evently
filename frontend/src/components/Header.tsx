import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Menu, Bell, QrCode, Ticket, Calendar, Info, Check, CheckSquare } from 'lucide-react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';

const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 500);
  const { user } = useUser();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotification();
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  useEffect(() => {
    setShowNotifications(false);
  }, [location.pathname]);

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
              
              {/* Notification Bell with Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-2 lg:p-3 rounded-2xl transition-all duration-200 ${
                    showNotifications ? 'bg-gray-100 text-emerald-600' : 'hover:bg-gray-100/80 text-gray-600'
                  }`}
                >
                  <Bell className="w-5 h-5 lg:w-6 h-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 lg:w-6 lg:h-6 bg-rose-500 text-white text-[10px] lg:text-xs rounded-full flex items-center justify-center font-semibold shadow-lg animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 lg:w-96 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-gray-100/80 z-50 overflow-hidden animate-slide-in">
                    {/* Header */}
                    <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                      <h3 className="font-semibold text-gray-900 text-sm lg:text-base">Notifications</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllAsRead()}
                          className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center space-x-1 transition-colors"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>

                    {/* Notification List */}
                    <div className="max-h-80 lg:max-h-96 overflow-y-auto divide-y divide-gray-50">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                          <p className="text-sm font-medium text-gray-900">All caught up!</p>
                          <p className="text-xs text-gray-400 mt-1">No notifications yet.</p>
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => !notif.is_read && markAsRead(notif.id)}
                            className={`p-4 flex items-start space-x-3 transition-colors duration-150 cursor-pointer ${
                              notif.is_read ? 'opacity-70 hover:bg-gray-50/40' : 'bg-emerald-50/20 hover:bg-emerald-50/40'
                            }`}
                          >
                            {/* Icon indicator */}
                            <div
                              className={`p-2 rounded-xl mt-0.5 ${
                                notif.type === 'booking'
                                  ? 'bg-emerald-50 text-emerald-600'
                                  : notif.type === 'event'
                                  ? 'bg-amber-50 text-amber-600'
                                  : 'bg-blue-50 text-blue-600'
                              }`}
                            >
                              {notif.type === 'booking' ? (
                                <Ticket className="w-4 h-4" />
                              ) : notif.type === 'event' ? (
                                <Calendar className="w-4 h-4" />
                              ) : (
                                <Info className="w-4 h-4" />
                              )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className={`text-xs font-semibold text-gray-900 truncate ${!notif.is_read && 'text-emerald-950'}`}>
                                  {notif.title}
                                </p>
                                <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap ml-2">
                                  {formatTimeAgo(notif.created_at)}
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 mt-1 leading-relaxed break-words">
                                {notif.message}
                              </p>
                            </div>

                            {/* Unread Indicator dot */}
                            {!notif.is_read && (
                              <div className="w-2 h-2 bg-emerald-500 rounded-full mt-2 flex-shrink-0" />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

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