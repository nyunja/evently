import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, Eye, Users, Calendar,
  TrendingUp, DollarSign, BarChart3, Filter, Download,
  CheckCircle, XCircle, Clock
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import api from '../services/api';

const AdminPage: React.FC = () => {
  const { events, addEvent, updateEvent, deleteEvent, updateEventStatus, fetchEvents } = useEvents();
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [statsData, setStatsData] = useState<any>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);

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
    { id: 'pending', label: 'Pending Approvals', icon: Clock },
    { id: 'users', label: 'Users', icon: Users },
  ];

  useEffect(() => {
    const loadAdminData = async () => {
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
  }, [activeTab]);

  const handleAddEvent = async () => {
    try {
      const eventData = {
        ...newEvent,
        price: parseFloat(newEvent.price) || 0,
        capacity: parseInt(newEvent.capacity) || 0,
        availableSeats: parseInt(newEvent.capacity) || 0,
        rating: 0,
        image: newEvent.image || 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
      };
      
      await addEvent(eventData);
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
    } catch (err) {
      console.error('Failed to add event:', err);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await updateEventStatus(id, 'approved');
    } catch (err) {
      console.error('Approval failed', err);
    }
  };

  const handleReject = async (id: string) => {
    try {
      if (window.confirm('Are you sure you want to reject this event?')) {
        await updateEventStatus(id, 'rejected');
      }
    } catch (err) {
      console.error('Rejection failed', err);
    }
  };

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase())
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
              onClick={() => setShowAddEvent(true)}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Add Event</span>
            </button>
          </div>
        </div>

        {/* Modal and Stats grid ... */}
        {showAddEvent && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Create Admin Event</h2>
              {/* Form fields same as before ... */}
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                 <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
                  <input type="text" value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <input type="text" value={newEvent.category} onChange={(e) => setNewEvent({...newEvent, category: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                  <input type="date" value={newEvent.date} onChange={(e) => setNewEvent({...newEvent, date: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time</label>
                  <input type="time" value={newEvent.time} onChange={(e) => setNewEvent({...newEvent, time: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
                  <input type="text" value={newEvent.venue} onChange={(e) => setNewEvent({...newEvent, venue: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input type="text" value={newEvent.location} onChange={(e) => setNewEvent({...newEvent, location: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Price ($)</label>
                  <input type="number" value={newEvent.price} onChange={(e) => setNewEvent({...newEvent, price: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
                  <input type="number" value={newEvent.capacity} onChange={(e) => setNewEvent({...newEvent, capacity: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea value={newEvent.description} onChange={(e) => setNewEvent({...newEvent, description: e.target.value})} rows={3} className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all" />
              </div>
              <div className="flex space-x-4">
                <button onClick={() => setShowAddEvent(false)} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-semibold hover:bg-gray-200 transition-colors">Cancel</button>
                <button onClick={handleAddEvent} className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all">Create Approved</button>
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
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                event.status === 'approved' ? 'bg-green-100 text-green-700' : 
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
                                <button onClick={() => deleteEvent(event.id)} className="p-2 text-gray-400 hover:bg-gray-100 rounded-xl transition-colors">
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
               <div className="bg-gray-50 rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-white border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {users.map(u => (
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
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={2} className="px-6 py-12 text-center text-gray-500">No users found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;