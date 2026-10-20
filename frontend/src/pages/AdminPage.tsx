import React, { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import {
  Plus, Search, Edit, Trash2, Users, Calendar,
  TrendingUp, DollarSign, BarChart3,
  CheckCircle, XCircle, Clock, QrCode
} from 'lucide-react';
import { useEvents, Event } from '../context/EventContext';
import api from '../services/api';

const emptyEventForm = () => ({
  title: '',
  date: '',
  time: '',
  venue: '',
  location: '',
  category: '',
  price: '',
  description: '',
  capacity: '100',
  image: '',
  has_assigned_seats: false,
  extras: [] as { name: string; price: string; description: string }[],
});

const AdminPage: React.FC = () => {
  const { events, addEvent, deleteEvent, updateEventStatus, fetchEvents } = useEvents();
  interface AdminUser {
    id: string;
    name: string;
    email: string;
    role: 'user' | 'admin';
  }

  interface DailyRevenue {
    date: string;
    revenue: number;
  }

  interface StatsData {
    totalEvents?: number;
    pendingEvents?: number;
    ticketsSold?: number;
    revenue?: number;
    dailyRevenue?: DailyRevenue[];
  }

  interface CheckInResult {
    qr_code: string;
    quantity: number;
  }

  interface AxiosErrorLike {
    response?: {
      data?: {
        error?: string;
      };
    };
    message?: string;
  }

  const [activeTab, setActiveTab] = useState('overview');
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [statsData, setStatsData] = useState<StatsData | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [addEventError, setAddEventError] = useState('');

  const [qrCodeInput, setQrCodeInput] = useState('');
  const [checkInResult, setCheckInResult] = useState<CheckInResult | null>(null);
  const [checkInError, setCheckInError] = useState('');

  const [newEvent, setNewEvent] = useState(emptyEventForm);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'pending', label: 'Pending Approvals', icon: Clock },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'checkin', label: 'Door Check-in', icon: QrCode },
  ];

  useEffect(() => {
    const loadAdminData = async () => {
      setSearchTerm(''); // Clear search when switching tabs to avoid confusion
      try {
        if (activeTab === 'pending') {
          await fetchEvents('pending');
        } else if (activeTab === 'events') {
          await fetchEvents();
        } else if (activeTab === 'users') {
          const res = await api.get('/admin/users');
          setUsers(res.data);
        } else if (activeTab === 'overview') {
          setIsLoadingStats(true);
          const res = await api.get('/admin/stats');
          setStatsData(res.data);
          setIsLoadingStats(false);
          await fetchEvents(); // Also get events for the count
        }
      } catch (err) {
        console.error('Failed to load admin data:', err);
      }
    };
    loadAdminData();
  }, [activeTab, fetchEvents]);

  const resetNewEvent = () => {
    setNewEvent(emptyEventForm());
    setAddEventError('');
  };

  const closeAddEvent = () => {
    resetNewEvent();
    setShowAddEvent(false);
  };

  const handleAddEvent = async () => {
    setAddEventError('');
    try {
      const eventData = {
        ...newEvent,
        price: parseFloat(newEvent.price) || 0,
        capacity: parseInt(newEvent.capacity) || 100,
        available_seats: parseInt(newEvent.capacity) || 100,
        rating: 0,
        image: newEvent.image || 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
        extras: newEvent.extras.map(e => ({ ...e, price: parseFloat(e.price) || 0 }))
      };

      await addEvent(eventData as Omit<Event, 'id' | 'status'>);
      closeAddEvent();
    } catch (err) {
      console.error('Failed to add event:', err);
      setAddEventError(err instanceof Error ? err.message : 'Failed to add event');
    }
  };

  const addExtraField = () => {
    setNewEvent({
      ...newEvent,
      extras: [...newEvent.extras, { name: '', price: '', description: '' }]
    });
  };

  const updateExtraField = (index: number, field: string, value: string) => {
    const updatedExtras = newEvent.extras.map((extra, extraIndex) =>
      extraIndex === index ? { ...extra, [field]: value } : extra
    );
    setNewEvent({ ...newEvent, extras: updatedExtras });
  };

  const handleApprove = async (id: string) => {
    try {
      await updateEventStatus(id, 'approved');
      if (activeTab === 'pending') {
        await fetchEvents('pending');
      }
    } catch (err) {
      console.error('Approval failed', err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      if (window.confirm('Are you sure you want to reject this event?')) {
        await updateEventStatus(id, 'rejected');
        if (activeTab === 'pending') {
          await fetchEvents('pending');
        }
      }
    } catch (err) {
      console.error('Rejection failed', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this event? This action cannot be undone.')) return;
    try {
      await deleteEvent(id);
    } catch (err) {
      console.error('Delete failed', err);
    }
  };

  const handleCheckIn = async () => {
    setCheckInError('');
    setCheckInResult(null);
    if (!qrCodeInput) {
      setCheckInError('Please enter a QR code');
      return;
    }
    try {
      const res = await api.post('/admin/check-in', { qrCode: qrCodeInput });
      setCheckInResult(res.data.booking);
      setQrCodeInput(''); // Clear input after success
    } catch (err) {
      const errorObj = err as AxiosErrorLike;
      setCheckInError(errorObj.response?.data?.error || 'Check-in failed. Invalid QR code.');
    }
  };

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
    event.venue.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  // Stats configuration
  const stats = [
    {
      title: 'Total Events',
      value: statsData?.totalEvents?.toString() || events.length.toString(),
      change: '+12%',
      trend: 'up',
      icon: Calendar,
      color: 'from-blue-400 to-blue-600'
    },
    {
      title: 'Pending',
      value: statsData?.pendingEvents?.toString() || events.filter(e => e.status === 'pending').length.toString(),
      change: 'Action Required',
      trend: 'neutral',
      icon: Clock,
      color: 'from-amber-400 to-amber-600'
    },
    {
      title: 'Tickets Sold',
      value: statsData?.ticketsSold?.toLocaleString() || '0',
      change: '+8%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-emerald-400 to-emerald-600'
    },
    {
      title: 'Revenue',
      value: `$${statsData?.revenue?.toLocaleString() || '0'}`,
      change: '+15%',
      trend: 'up',
      icon: TrendingUp,
      color: 'from-purple-400 to-purple-600'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header omitted for brevity as it remains same but with useUser if needed */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Review events and manage platform activity</p>
            </div>
            <button
              onClick={() => {
                resetNewEvent();
                setShowAddEvent(true);
              }}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Event</span>
            </button>
          </div>
        </div>

        {/* Modal and Stats grid ... */}
        {showAddEvent && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Create New Event</h2>
                <button onClick={closeAddEvent} className="text-gray-400 hover:text-gray-600">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                    <input
                      type="text"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                      placeholder="Event title"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={newEvent.category}
                      onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Select Category</option>
                      <option value="Music">Music</option>
                      <option value="Theater">Theater</option>
                      <option value="Sports">Sports</option>
                      <option value="Comedy">Comedy</option>
                      <option value="Conference">Conference</option>
                      <option value="Festival">Festival</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <input
                      type="time"
                      value={newEvent.time}
                      onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                    <input
                      type="text"
                      value={newEvent.venue}
                      onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                      placeholder="e.g. Madison Square Garden"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                    <input
                      type="text"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                      placeholder="e.g. New York, NY"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ticket Price ($)</label>
                    <input
                      type="number"
                      value={newEvent.price}
                      onChange={(e) => setNewEvent({ ...newEvent, price: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                      placeholder="0 for free"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Total Capacity</label>
                    <input
                      type="number"
                      value={newEvent.capacity}
                      onChange={(e) => setNewEvent({ ...newEvent, capacity: e.target.value })}
                      className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                  <input
                    type="text"
                    value={newEvent.image}
                    onChange={(e) => setNewEvent({ ...newEvent, image: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    placeholder="https://images.unsplash.com/..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500 h-24"
                    placeholder="Describe your event..."
                  />
                </div>

                <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-2xl">
                  <input
                    type="checkbox"
                    id="hasSeats"
                    checked={newEvent.has_assigned_seats}
                    onChange={(e) => setNewEvent({ ...newEvent, has_assigned_seats: e.target.checked })}
                    className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                  />
                  <label htmlFor="hasSeats" className="text-sm font-medium text-gray-700">
                    Enable Assigned Seating (Auto-generates seats based on capacity)
                  </label>
                </div>

                <div className="border-t border-gray-100 pt-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-gray-800">Event Extras</h3>
                    <button
                      onClick={addExtraField}
                      className="text-sm text-emerald-600 font-medium flex items-center hover:text-emerald-700"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Extra
                    </button>
                  </div>
                  <div className="space-y-4">
                    {newEvent.extras.map((extra, idx) => (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-gray-50 rounded-2xl relative">
                        <input
                          type="text"
                          placeholder="Name (e.g. VIP Lounge)"
                          value={extra.name}
                          onChange={(e) => updateExtraField(idx, 'name', e.target.value)}
                          className="px-3 py-2 bg-white border border-gray-100 rounded-xl text-sm"
                        />
                        <input
                          type="number"
                          placeholder="Price ($)"
                          value={extra.price}
                          onChange={(e) => updateExtraField(idx, 'price', e.target.value)}
                          className="px-3 py-2 bg-white border border-gray-100 rounded-xl text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Description"
                          value={extra.description}
                          onChange={(e) => updateExtraField(idx, 'description', e.target.value)}
                          className="px-3 py-2 bg-white border border-gray-100 rounded-xl text-sm"
                        />
                        <button
                          onClick={() => {
                            const updated = newEvent.extras.filter((_, i) => i !== idx);
                            setNewEvent({ ...newEvent, extras: updated });
                          }}
                          className="absolute -top-2 -right-2 bg-white rounded-full shadow-md p-1 text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {newEvent.extras.length === 0 && (
                      <p className="text-sm text-gray-400 text-center italic">No extras added yet.</p>
                    )}
                  </div>
                </div>

                {addEventError && (
                  <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium border border-red-100">
                    {addEventError}
                  </div>
                )}

                <div className="flex space-x-4 pt-4">
                  <button
                    onClick={closeAddEvent}
                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddEvent}
                    className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-bold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg"
                  >
                    Create Event
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-lg mb-8">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-8 py-4 font-medium transition-colors whitespace-nowrap ${activeTab === tab.id ? 'text-emerald-600 border-b-2 border-emerald-600' : 'text-gray-600 hover:text-gray-800'}`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-8">
            {activeTab === 'overview' && isLoadingStats && (
              <p className="text-sm text-gray-500 mb-4">Loading dashboard stats…</p>
            )}

            {activeTab === 'overview' && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                  <div key={stat.title} className={`bg-gradient-to-br ${stat.color} p-6 rounded-2xl text-white`}>
                    <div className="flex items-center justify-between mb-4">
                      <stat.icon className="w-8 h-8 text-white/50" />
                    </div>
                    <p className="text-white/80 text-sm mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'overview' && statsData?.dailyRevenue && statsData.dailyRevenue.length > 0 && (
              <div className="mt-8 bg-white border border-gray-100 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-800 mb-6">Revenue - Last 7 Days</h3>
                <div className="h-64 flex items-end space-x-2">
                  {statsData.dailyRevenue.map((day: DailyRevenue, idx: number) => {
                    const maxRevenue = Math.max(...(statsData.dailyRevenue || []).map((d: DailyRevenue) => d.revenue), 1);
                    const heightPercent = (day.revenue / maxRevenue) * 100;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center justify-end group">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-semibold text-emerald-600 mb-2">
                          ${day.revenue}
                        </div>
                        <div 
                          className="w-full bg-emerald-500 rounded-t-md transition-all hover:bg-emerald-400" 
                          style={{ height: `${Math.max(heightPercent, 5)}%` }}
                        ></div>
                        <span className="text-xs text-gray-500 mt-2 truncate w-full text-center">{day.date.substring(5)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(activeTab === 'events' || activeTab === 'pending') && (
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="text" placeholder="Search events..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white border-b border-gray-200">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Event</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Organizer</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredEvents.map((event) => (
                          <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-medium text-gray-900">{event.title}</div>
                              <div className="text-sm text-gray-500">{event.date} • {event.venue}</div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {event.organizer_name || 'System Admin'}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${event.status === 'approved' ? 'bg-green-100 text-green-700' :
                                  event.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                    'bg-red-100 text-red-700'
                                }`}>
                                {event.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                {event.status === 'pending' && (
                                  <>
                                    <button onClick={() => handleApprove(event.id)} className="p-2 text-green-600 hover:bg-green-50 rounded-xl transition-colors" title="Approve">
                                      <CheckCircle className="w-5 h-5" />
                                    </button>
                                    <button onClick={() => handleReject(event.id)} className="p-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors" title="Reject">
                                      <XCircle className="w-5 h-5" />
                                    </button>
                                  </>
                                )}
                                <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-xl transition-colors">
                                  <Edit className="w-5 h-5" />
                                </button>
                                <button onClick={() => handleDelete(event.id)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-xl transition-colors">
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {filteredEvents.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-6 py-12 text-center text-gray-500">No events found</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>

                <div className="bg-gray-50 rounded-2xl overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-white border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white">
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{u.name}</div>
                            <div className="text-sm text-gray-500">{u.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                              {u.role}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 && (
                        <tr>
                          <td colSpan={2} className="px-6 py-12 text-center text-gray-500">No users found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'checkin' && (
              <div className="max-w-md mx-auto space-y-6 pt-8">
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-6 text-center">
                  <div className="bg-emerald-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <QrCode className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Manual Door Check-in</h3>
                  <p className="text-gray-500 text-sm mb-6">Enter or scan the ticket QR code string to verify and admit attendees.</p>
                  
                  <div className="space-y-4">
                    <input 
                      type="text" 
                      value={qrCodeInput}
                      onChange={(e) => setQrCodeInput(e.target.value)}
                      placeholder="e.g. QR-1698765432-ABCDE"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500 border-0 outline-none text-center font-mono"
                    />
                    <button 
                      onClick={handleCheckIn}
                      className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md"
                    >
                      Verify & Check-in
                    </button>
                  </div>

                  {checkInError && (
                    <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium flex items-start space-x-2 text-left">
                      <XCircle className="w-5 h-5 flex-shrink-0" />
                      <span>{checkInError}</span>
                    </div>
                  )}

                  {checkInResult && (
                    <div className="mt-6 p-4 bg-emerald-50 text-emerald-700 rounded-xl text-left border border-emerald-100">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-6 h-6 text-emerald-600" />
                        <span className="font-bold text-lg">Check-in Successful!</span>
                      </div>
                      <div className="space-y-1 text-sm pl-8 text-emerald-800">
                        <p><strong>Ticket:</strong> {checkInResult.qr_code}</p>
                        <p><strong>Quantity Admitted:</strong> {checkInResult.quantity}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;