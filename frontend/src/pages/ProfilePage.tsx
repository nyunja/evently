import React, { useState } from 'react';
import { 
  User, Calendar, Heart, Settings, Bell, CreditCard, 
  MapPin, Clock, QrCode, Download, Share2, Star,
  Ticket, Gift, Plus, Wallet
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { Link } from 'react-router-dom';

const ProfilePage: React.FC = () => {
  const { user, bookings, favorites, updateBalance } = useUser();
  const [activeTab, setActiveTab] = useState('tickets');
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [fundAmount, setFundAmount] = useState('');

  const tabs = [
    { id: 'tickets', label: 'My Tickets', icon: Ticket },
    { id: 'favorites', label: 'Favorites', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Mock upcoming events
  const upcomingBookings = [
    {
      id: '1',
      eventTitle: 'Summer Music Festival',
      eventDate: '17th Dec, 2024',
      eventTime: '20:30',
      venue: 'Lux Hall',
      seats: ['B7', 'B8'],
      totalPrice: 52,
      bookingDate: '2024-12-01',
      qrCode: 'QR-12345',
      status: 'confirmed',
      image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
    },
    {
      id: '2',
      eventTitle: 'Jazz Night',
      eventDate: '20th Dec, 2024',
      eventTime: '21:00',
      venue: 'Blue Note',
      seats: ['A12'],
      totalPrice: 35,
      bookingDate: '2024-12-02',
      qrCode: 'QR-12346',
      status: 'confirmed',
      image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
    },
  ];

  const pastBookings = [
    {
      id: '3',
      eventTitle: 'Tech Conference 2024',
      eventDate: '15th Nov, 2024',
      eventTime: '09:00',
      venue: 'Convention Center',
      seats: ['C15'],
      totalPrice: 120,
      bookingDate: '2024-11-01',
      qrCode: 'QR-12347',
      status: 'attended',
      image: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
    },
  ];

  const favoriteEvents = [
    {
      id: '4',
      title: 'Broadway Musical',
      date: 'Coming Soon',
      venue: 'Broadway Theater',
      price: 85,
      image: 'https://images.pexels.com/photos/3822864/pexels-photo-3822864.jpeg',
      category: 'Theater',
      rating: 4.9,
    },
    {
      id: '5',
      title: 'Food Festival',
      date: 'Next Month',
      venue: 'City Square',
      price: 20,
      image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
      category: 'Food',
      rating: 4.7,
    },
  ];

  const handleAddFunds = () => {
    const amount = parseFloat(fundAmount);
    if (amount > 0) {
      updateBalance(amount);
      setFundAmount('');
      setShowAddFunds(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  Hello, {user?.name}!
                </h1>
                <p className="text-gray-600 mb-4">{user?.email}</p>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {upcomingBookings.length} upcoming events
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Heart className="w-5 h-5 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {favoriteEvents.length} favorites
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Balance Card */}
            <div className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl p-6 text-white min-w-64">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-emerald-100 text-sm">Balance</p>
                  <p className="text-3xl font-bold">${user?.balance?.toFixed(2)}</p>
                </div>
                <Wallet className="w-8 h-8 text-emerald-100" />
              </div>
              <button
                onClick={() => setShowAddFunds(true)}
                className="w-full bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white py-2 px-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Funds</span>
              </button>
            </div>
          </div>
        </div>

        {/* Add Funds Modal */}
        {showAddFunds && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Add Funds</h2>
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder="Enter amount"
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[25, 50, 100].map((amount) => (
                    <button
                      key={amount}
                      onClick={() => setFundAmount(amount.toString())}
                      className="py-2 px-4 bg-gray-100 hover:bg-emerald-100 rounded-xl transition-colors"
                    >
                      ${amount}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAddFunds(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddFunds}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all"
                >
                  Add Funds
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-3xl shadow-lg mb-8">
          <div className="flex border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center space-x-2 px-8 py-4 font-medium transition-colors
                  ${activeTab === tab.id
                    ? 'text-emerald-600 border-b-2 border-emerald-600'
                    : 'text-gray-600 hover:text-gray-800'
                  }
                `}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* My Tickets Tab */}
            {activeTab === 'tickets' && (
              <div className="space-y-8">
                {/* Upcoming Events */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Upcoming Events</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {upcomingBookings.map((booking) => (
                      <div key={booking.id} className="bg-gray-50 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                        <div className="flex space-x-4 mb-4">
                          <img
                            src={booking.image}
                            alt={booking.eventTitle}
                            className="w-16 h-16 rounded-2xl object-cover"
                          />
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-800 mb-1">{booking.eventTitle}</h3>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>{booking.eventDate}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                <span>{booking.eventTime}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MapPin className="w-3 h-3" />
                                <span>{booking.venue}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-emerald-600">${booking.totalPrice}</p>
                            <p className="text-xs text-gray-500">Seats: {booking.seats.join(', ')}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                          <div className="flex items-center space-x-2">
                            <QrCode className="w-5 h-5 text-gray-400" />
                            <span className="text-sm text-gray-600">#{booking.qrCode}</span>
                          </div>
                          <div className="flex space-x-2">
                            <button className="p-2 bg-white rounded-xl hover:shadow-md transition-shadow">
                              <Download className="w-4 h-4 text-gray-600" />
                            </button>
                            <button className="p-2 bg-white rounded-xl hover:shadow-md transition-shadow">
                              <Share2 className="w-4 h-4 text-gray-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Past Events */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Past Events</h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    {pastBookings.map((booking) => (
                      <div key={booking.id} className="bg-gray-50 rounded-2xl p-6 opacity-75">
                        <div className="flex space-x-4 mb-4">
                          <img
                            src={booking.image}
                            alt={booking.eventTitle}
                            className="w-16 h-16 rounded-2xl object-cover grayscale"
                          />
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-800 mb-1">{booking.eventTitle}</h3>
                            <div className="space-y-1 text-sm text-gray-600">
                              <div className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>{booking.eventDate}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <MapPin className="w-3 h-3" />
                                <span>{booking.venue}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                              Attended
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Favorites</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteEvents.map((event) => (
                    <Link
                      key={event.id}
                      to={`/events/${event.id}`}
                      className="group bg-gray-50 rounded-2xl overflow-hidden hover:shadow-lg transition-all"
                    >
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                            {event.category}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className="text-xs text-gray-600">{event.rating}</span>
                          </div>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">{event.title}</h3>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">{event.date}</span>
                          <span className="font-bold text-emerald-600">${event.price}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Account Settings</h2>
                  
                  <div className="space-y-6">
                    {/* Personal Information */}
                    <div className="bg-gray-50 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Full Name
                          </label>
                          <input
                            type="text"
                            defaultValue={user?.name}
                            className="w-full px-4 py-3 bg-white rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                          </label>
                          <input
                            type="email"
                            defaultValue={user?.email}
                            className="w-full px-4 py-3 bg-white rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Notifications */}
                    <div className="bg-gray-50 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Notifications</h3>
                      <div className="space-y-4">
                        {[
                          'Event reminders',
                          'New events in your area',
                          'Price drop alerts',
                          'Booking confirmations',
                        ].map((item) => (
                          <div key={item} className="flex items-center justify-between">
                            <span className="text-gray-700">{item}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input type="checkbox" className="sr-only peer" defaultChecked />
                              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Payment Methods */}
                    <div className="bg-gray-50 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Methods</h3>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-white rounded-2xl">
                          <div className="flex items-center space-x-3">
                            <CreditCard className="w-6 h-6 text-gray-600" />
                            <div>
                              <p className="font-medium text-gray-800">•••• •••• •••• 1234</p>
                              <p className="text-sm text-gray-600">Expires 12/26</p>
                            </div>
                          </div>
                          <button className="text-emerald-600 font-medium">Edit</button>
                        </div>
                        <button className="w-full p-4 border-2 border-dashed border-gray-300 rounded-2xl text-gray-600 hover:border-emerald-500 hover:text-emerald-600 transition-colors">
                          + Add New Payment Method
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;