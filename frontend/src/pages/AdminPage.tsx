import React, { useState } from 'react';
import { 
  Plus, Search, Edit, Trash2, Eye, Users, Calendar,
  TrendingUp, DollarSign, BarChart3, Filter, Download
} from 'lucide-react';
import { useEvents } from '../context/EventContext';

const AdminPage: React.FC = () => {
  const { events, addEvent, updateEvent, deleteEvent } = useEvents();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    venue: '',
    location: '',
    category: '',
    price: '',
    description: '',
    capacity: '',
    image: '',
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'users', label: 'Users', icon: Users },
  ];

  // Mock data for admin dashboard
  const stats = [
    {
      title: 'Total Events',
      value: '24',
      change: '+12%',
      trend: 'up',
      icon: Calendar,
      color: 'from-blue-400 to-blue-600',
    },
    {
      title: 'Tickets Sold',
      value: '1,847',
      change: '+8%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-emerald-400 to-emerald-600',
    },
    {
      title: 'Revenue',
      value: '$89,240',
      change: '+15%',
      trend: 'up',
      icon: TrendingUp,
      color: 'from-purple-400 to-purple-600',
    },
    {
      title: 'Active Users',
      value: '3,421',
      change: '+5%',
      trend: 'up',
      icon: Users,
      color: 'from-orange-400 to-orange-600',
    },
  ];

  const mockEvents = [
    {
      id: '1',
      title: 'Summer Music Festival',
      date: '2024-07-15',
      time: '18:00',
      venue: 'Central Park',
      location: 'New York, NY',
      category: 'Music',
      price: 45,
      capacity: 5000,
      soldTickets: 3247,
      status: 'published',
      revenue: 146115,
    },
    {
      id: '2',
      title: 'Tech Conference 2024',
      date: '2024-08-22',
      time: '09:00',
      venue: 'Convention Center',
      location: 'San Francisco, CA',
      category: 'Conference',
      price: 120,
      capacity: 2000,
      soldTickets: 1456,
      status: 'published',
      revenue: 174720,
    },
    {
      id: '3',
      title: 'Comedy Night',
      date: '2024-07-20',
      time: '20:30',
      venue: 'Comedy Club',
      location: 'Los Angeles, CA',
      category: 'Comedy',
      price: 25,
      capacity: 300,
      soldTickets: 178,
      status: 'draft',
      revenue: 4450,
    },
  ];

  const mockUsers = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      joinDate: '2024-01-15',
      ticketsPurchased: 12,
      totalSpent: 560,
      status: 'active',
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      joinDate: '2024-02-20',
      ticketsPurchased: 8,
      totalSpent: 320,
      status: 'active',
    },
    {
      id: '3',
      name: 'Mike Johnson',
      email: 'mike@example.com',
      joinDate: '2024-03-10',
      ticketsPurchased: 15,
      totalSpent: 750,
      status: 'inactive',
    },
  ];

  const handleAddEvent = () => {
    const event = {
      id: Date.now().toString(),
      ...newEvent,
      price: parseFloat(newEvent.price),
      capacity: parseInt(newEvent.capacity),
      availableSeats: parseInt(newEvent.capacity),
      rating: 4.5,
      image: newEvent.image || 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
    };
    
    addEvent(event);
    setNewEvent({
      title: '',
      date: '',
      time: '',
      venue: '',
      location: '',
      category: '',
      price: '',
      description: '',
      capacity: '',
      image: '',
    });
    setShowAddEvent(false);
  };

  const filteredEvents = mockEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-8 shadow-lg mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Manage your events and track performance</p>
            </div>
            <button
              onClick={() => setShowAddEvent(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Event</span>
            </button>
          </div>
        </div>

        {/* Add Event Modal */}
        {showAddEvent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-screen overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Event</h2>
              
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
                  <input
                    type="text"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={newEvent.category}
                    onChange={(e) => setNewEvent({...newEvent, category: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({...newEvent, date: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                  <input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({...newEvent, time: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
                  <input
                    type="text"
                    value={newEvent.venue}
                    onChange={(e) => setNewEvent({...newEvent, venue: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({...newEvent, location: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price ($)</label>
                  <input
                    type="number"
                    value={newEvent.price}
                    onChange={(e) => setNewEvent({...newEvent, price: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
                  <input
                    type="number"
                    value={newEvent.capacity}
                    onChange={(e) => setNewEvent({...newEvent, capacity: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  rows={4}
                  className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                />
              </div>
              
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowAddEvent(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-semibold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddEvent}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all"
                >
                  Add Event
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
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {stats.map((stat) => (
                    <div key={stat.title} className={`bg-gradient-to-br ${stat.color} p-6 rounded-2xl text-white`}>
                      <div className="flex items-center justify-between mb-4">
                        <stat.icon className="w-8 h-8 text-white/80" />
                        <span className="text-white/80 text-sm">{stat.change}</span>
                      </div>
                      <p className="text-white/80 text-sm mb-1">{stat.title}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Recent Activity */}
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-6">Recent Activity</h3>
                  <div className="space-y-4">
                    {[
                      { action: 'New event created', event: 'Summer Music Festival', time: '2 hours ago' },
                      { action: 'Tickets sold', event: 'Tech Conference 2024', time: '4 hours ago' },
                      { action: 'User registered', event: 'John Doe joined', time: '6 hours ago' },
                      { action: 'Event updated', event: 'Comedy Night', time: '1 day ago' },
                    ].map((activity, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-white rounded-xl">
                        <div>
                          <p className="font-medium text-gray-800">{activity.action}</p>
                          <p className="text-sm text-gray-600">{activity.event}</p>
                        </div>
                        <span className="text-sm text-gray-500">{activity.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Events Tab */}
            {activeTab === 'events' && (
              <div className="space-y-6">
                {/* Search and Filters */}
                <div className="flex items-center space-x-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search events..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>
                  <button className="flex items-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-colors">
                    <Filter className="w-5 h-5 text-gray-600" />
                    <span className="text-gray-700">Filter</span>
                  </button>
                  <button className="flex items-center space-x-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-colors">
                    <Download className="w-5 h-5 text-gray-600" />
                    <span className="text-gray-700">Export</span>
                  </button>
                </div>

                {/* Events Table */}
                <div className="bg-gray-50 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Event</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Date</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Venue</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Tickets Sold</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Revenue</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Status</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredEvents.map((event) => (
                          <tr key={event.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-gray-800">{event.title}</p>
                                <p className="text-sm text-gray-600">{event.category}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{event.date}</td>
                            <td className="px-6 py-4">
                              <div>
                                <p className="text-gray-800">{event.venue}</p>
                                <p className="text-sm text-gray-600">{event.location}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-gray-600">
                              {event.soldTickets}/{event.capacity}
                            </td>
                            <td className="px-6 py-4 font-medium text-emerald-600">
                              ${event.revenue.toLocaleString()}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                event.status === 'published'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {event.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-red-600 hover:bg-red-100 rounded-lg">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-white">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">User</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Join Date</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Tickets</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Total Spent</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Status</th>
                          <th className="px-6 py-4 text-left text-sm font-medium text-gray-600">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {mockUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div>
                                <p className="font-medium text-gray-800">{user.name}</p>
                                <p className="text-sm text-gray-600">{user.email}</p>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-gray-600">{user.joinDate}</td>
                            <td className="px-6 py-4 text-gray-600">{user.ticketsPurchased}</td>
                            <td className="px-6 py-4 font-medium text-emerald-600">
                              ${user.totalSpent}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                user.status === 'active'
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-gray-100 text-gray-700'
                              }`}>
                                {user.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex space-x-2">
                                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                                  <Edit className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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

export default AdminPage;