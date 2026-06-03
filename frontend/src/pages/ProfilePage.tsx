import React, { useState } from 'react';
import { 
  User, Calendar, Heart, Settings, CreditCard, 
  MapPin, Clock, QrCode, Download, Share2, Star,
  Ticket, Plus, Wallet, Smartphone, CheckCircle2, Loader2
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useEvents } from '../context/EventContext';
import api from '../services/api';
import { Link } from 'react-router-dom';
import AddToCalendar from '../components/AddToCalendar';
import { Event } from '../context/EventContext';

const ProfilePage: React.FC = () => {
  const { user, bookings, favorites, updateBalance, updateProfile } = useUser();
  const { events } = useEvents();
  const [activeTab, setActiveTab] = useState('tickets');
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [fundAmount, setFundAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mpesa'>('mpesa');
  const [mpesaPhone, setMpesaPhone] = useState('');
  const [stkPushStatus, setStkPushStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const tabs = [
    { id: 'tickets', label: 'My Tickets', icon: Ticket },
    { id: 'favorites', label: 'Favorites', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  // Use bookings from context, fallback to empty array
  const upcomingBookings = (bookings || []).filter(b => {
    const bookingDate = new Date(b.eventDate);
    const now = new Date();
    // If date is invalid or in the future, treat as upcoming
    return isNaN(bookingDate.getTime()) || bookingDate >= now;
  });

  const pastBookings = (bookings || []).filter(b => {
    const bookingDate = new Date(b.eventDate);
    const now = new Date();
    // Only show as past if date is valid AND in the past
    return !isNaN(bookingDate.getTime()) && bookingDate < now;
  });

  const favoriteEvents = events.filter(e => favorites.includes(e.id));

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      await updateProfile(profileData);
      alert('Profile updated successfully!');
    } catch {
      alert('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddFunds = async () => {
    const amount = parseFloat(fundAmount);
    if (!amount || amount <= 0) {
      setStkPushStatus('Please enter a valid amount.');
      return;
    }

    if (paymentMethod === 'mpesa' && !mpesaPhone) {
      setStkPushStatus('Please enter your phone number.');
      return;
    }

    setIsSubmitting(true);
    setStkPushStatus('Processing...');

    try {
      if (paymentMethod === 'card') {
        await updateBalance(amount);
        setStkPushStatus('Balance updated successfully!');
        setTimeout(() => {
          setShowAddFunds(false);
          setStkPushStatus('');
          setFundAmount('');
        }, 2000);
      } else {
        const res = await api.post('/mpesa/stkpush', {
          amount,
          phoneNumber: mpesaPhone
        });
        setStkPushStatus(res.data.message || 'Check your phone for the STK Push!');
        setTimeout(() => {
          setShowAddFunds(false);
          setStkPushStatus('');
          setFundAmount('');
          setMpesaPhone('');
        }, 5000);
      }
    } catch (err) {
      interface AxiosErrorLike {
        response?: {
          data?: {
            error?: string;
          };
        };
      }
      const errorObj = err as AxiosErrorLike;
      setStkPushStatus(errorObj.response?.data?.error || 'Failed to initiate payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleNotification = async (key: string) => {
    if (!user) return;
    try {
      const newSettings = {
        ...user.notification_settings,
        [key]: !(user.notification_settings as Record<string, boolean>)[key]
      };
      await updateProfile({ notification_settings: newSettings });
    } catch (err) {
      console.error('Failed to update notification settings', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Profile Header */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-inner">
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-white" />
                )}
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
                  <p className="text-3xl font-bold">
                    ${user?.balance !== undefined ? Number(user.balance).toFixed(2) : '0.00'}
                  </p>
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
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full relative overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">Add Funds</h2>
                    <p className="text-slate-500 text-sm mt-1">Select your preferred payment method</p>
                  </div>
                  <button 
                    onClick={() => !isSubmitting && setShowAddFunds(false)}
                    disabled={isSubmitting}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
                  >
                    <Plus className="w-6 h-6 rotate-45" />
                  </button>
                </div>

                {stkPushStatus && (
                  <div className={`mb-6 p-4 rounded-2xl text-sm font-medium flex items-center space-x-2 animate-in slide-in-from-top-2 ${
                    stkPushStatus.includes('Failed') || stkPushStatus.includes('Please') || stkPushStatus.includes('error') 
                      ? 'bg-red-50 text-red-600' 
                      : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    {stkPushStatus.includes('successfully') || stkPushStatus.includes('Check your phone') ? (
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    ) : null}
                    <span>{stkPushStatus}</span>
                  </div>
                )}

                <div className="space-y-6">
                  {/* Payment Method Toggle */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Payment Method</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setPaymentMethod('mpesa')}
                        disabled={isSubmitting}
                        className={`
                          flex items-center justify-center space-x-2 py-4 rounded-2xl font-semibold transition-all border-2
                          ${paymentMethod === 'mpesa'
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                            : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                          }
                        `}
                      >
                        <Smartphone className="w-5 h-5" />
                        <span>M-Pesa</span>
                      </button>
                      <button
                        onClick={() => setPaymentMethod('card')}
                        disabled={isSubmitting}
                        className={`
                          flex items-center justify-center space-x-2 py-4 rounded-2xl font-semibold transition-all border-2
                          ${paymentMethod === 'card'
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                            : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                          }
                        `}
                      >
                        <CreditCard className="w-5 h-5" />
                        <span>Card</span>
                      </button>
                    </div>
                  </div>

                  {/* Quick Select */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Quick Select</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[10, 50, 100].map((amount) => (
                        <button
                          key={amount}
                          onClick={() => setFundAmount(amount.toString())}
                          disabled={isSubmitting}
                          className={`
                            py-3 rounded-xl font-semibold transition-all border-2
                            ${fundAmount === amount.toString()
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                              : 'bg-slate-50 border-transparent text-slate-600 hover:bg-slate-100'
                            }
                          `}
                        >
                          ${amount}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Amount</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                        <input
                          type="number"
                          value={fundAmount}
                          onChange={(e) => setFundAmount(e.target.value)}
                          disabled={isSubmitting}
                          placeholder="0.00"
                          className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/30 focus:bg-white rounded-2xl py-4 pl-8 pr-4 text-slate-800 font-bold placeholder:text-slate-300 outline-none transition-all"
                        />
                      </div>
                    </div>

                    {paymentMethod === 'mpesa' && (
                      <div className="animate-in slide-in-from-top-4 duration-300">
                        <label className="block text-sm font-medium text-slate-700 mb-3 ml-1">Safaricom Phone Number</label>
                        <div className="relative">
                          <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                          <input
                            type="tel"
                            value={mpesaPhone}
                            onChange={(e) => setMpesaPhone(e.target.value)}
                            disabled={isSubmitting}
                            placeholder="254..."
                            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500/30 focus:bg-white rounded-2xl py-4 pl-12 pr-4 text-slate-800 font-bold placeholder:text-slate-300 outline-none transition-all"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleAddFunds}
                    disabled={isSubmitting || !fundAmount || parseFloat(fundAmount) <= 0 || (paymentMethod === 'mpesa' && !mpesaPhone)}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        {paymentMethod === 'mpesa' ? <Smartphone className="w-5 h-5" /> : <Plus className="w-4 h-4" />}
                        <span>{paymentMethod === 'mpesa' ? 'Pay with M-Pesa' : 'Top Up Now'}</span>
                      </>
                    )}
                  </button>
                </div>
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
                    {upcomingBookings.length > 0 ? (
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
                                <p className="text-xs text-gray-500">Seats: {(booking.seats || []).join(', ') || 'General Admission'}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                              <div className="flex items-center space-x-2">
                                <QrCode className="w-5 h-5 text-gray-400" />
                                <span className="text-sm text-gray-600">#{booking.qrCode}</span>
                              </div>
                              <div className="flex space-x-2">
                                <AddToCalendar 
                                  event={{
                                    title: booking.eventTitle,
                                    description: booking.description || '',
                                    date: booking.eventDate,
                                    time: booking.eventTime,
                                    venue: booking.venue,
                                    location: booking.location || '',
                                    id: booking.eventId,
                                    category: '',
                                    price: 0,
                                    rating: 0,
                                    image: booking.image,
                                    status: 'approved',
                                    has_assigned_seats: false,
                                    capacity: 100,
                                    available_seats: 100,
                                    extras: []
                                  } as Event} 
                                />
                                <button className="p-2 bg-white rounded-xl hover:shadow-md transition-shadow text-emerald-600 border border-emerald-200 ml-2">
                                  <Download className="w-4 h-4" />
                                </button>
                                <button className="p-2 bg-white rounded-xl hover:shadow-md transition-shadow text-emerald-600 border border-emerald-200">
                                  <Share2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-gray-50 rounded-2xl p-12 text-center">
                        <Ticket className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Upcoming Tickets</h3>
                        <p className="text-gray-500 mb-6">You haven't booked any events yet.</p>
                        <Link 
                          to="/events" 
                          className="inline-flex items-center space-x-2 text-emerald-600 font-semibold hover:text-emerald-700 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Browse Events</span>
                        </Link>
                      </div>
                    )}
                </div>

                {/* Past Events */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Past Events</h2>
                  {pastBookings.length > 0 ? (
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
                  ) : (
                    <div className="bg-gray-50/50 rounded-2xl p-8 text-center border-2 border-dashed border-gray-200">
                      <p className="text-gray-500">No past events found in your history.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Favorites Tab */}
            {activeTab === 'favorites' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Favorites</h2>
                {favoriteEvents.length > 0 ? (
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
                ) : (
                  <div className="bg-gray-50 rounded-2xl p-12 text-center">
                    <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">Your Favorites is Empty</h3>
                    <p className="text-gray-500 mb-6">Start exploring events and save the ones you love!</p>
                    <Link 
                      to="/events" 
                      className="inline-flex items-center border-2 border-emerald-500 text-emerald-600 px-6 py-2 rounded-xl font-semibold hover:bg-emerald-500 hover:text-white transition-all"
                    >
                      Explore Events
                    </Link>
                  </div>
                )}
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
                            value={profileData.name}
                            onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                            className="w-full px-4 py-3 bg-white rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={profileData.email}
                            onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                            className="w-full px-4 py-3 bg-white rounded-2xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                          />
                        </div>
                      </div>
                      <div className="mt-4 flex justify-end">
                        <button
                          onClick={handleSaveProfile}
                          disabled={isSaving}
                          className="px-6 py-2 bg-emerald-500 text-white rounded-xl font-semibold hover:bg-emerald-600 transition-colors disabled:opacity-50"
                        >
                          {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    </div>

                    {/* Notifications */}
                    <div className="bg-gray-50 rounded-2xl p-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">Notifications</h3>
                      <div className="space-y-4">
                        {[
                          { key: 'eventReminders', label: 'Event reminders' },
                          { key: 'newEvents', label: 'New events in your area' },
                          { key: 'priceDrops', label: 'Price drop alerts' },
                          { key: 'bookingConfirmations', label: 'Booking confirmations' },
                        ].map((item) => (
                          <div key={item.key} className="flex items-center justify-between">
                            <span className="text-gray-700">{item.label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input 
                                type="checkbox" 
                                className="sr-only peer" 
                                checked={user?.notification_settings?.[item.key as keyof typeof user.notification_settings] || false} 
                                onChange={() => handleToggleNotification(item.key)}
                              />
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