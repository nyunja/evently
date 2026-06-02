import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { Search, Calendar, MapPin, Star, Heart, Plus, XCircle, Trash2, Map, List } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useUser } from '../context/UserContext';
import EventMap from '../components/EventMap';

const PRICE_RANGES: Record<string, { price_min?: number; price_max?: number }> = {
  'all':     {},
  '0-25':    { price_min: 0,   price_max: 25 },
  '25-50':   { price_min: 25,  price_max: 50 },
  '50-100':  { price_min: 50,  price_max: 100 },
  '100+':    { price_min: 100 },
};

const EventsPage: React.FC = () => {
  const { addEvent, fetchFilteredEvents, pagedEvents, nextCursor, hasMore, isFilterLoading, isFetchingMore, error } = useEvents();
  const { user, favorites, toggleFavorite } = useUser();
  const location = useLocation();

  if (error) {
    const is404 = error.includes('404') || error.toLowerCase().includes('not found');
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 px-4 text-center animate-in fade-in duration-300">
        <div className={`p-4 ${is404 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'} rounded-full`}>
          <Calendar className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">
          {is404 ? 'No Events Scheduled Yet' : 'Oops! Something went wrong'}
        </h2>
        <p className="text-gray-500 max-w-md">
          {is404 
            ? "We couldn't find any upcoming events on the server. If this is a new deployment, the server might still be initializing or running database migrations." 
            : error
          }
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors font-medium shadow-md active:scale-95"
        >
          {is404 ? 'Check for Events' : 'Try Again'}
        </button>
      </div>
    );
  }

  // Filter & sort state
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Modal & form state for "Host Event"
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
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

  // Infinite scroll sentinel ref
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Sync search/category from URL params (driven by Header search)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchTerm(params.get('search') || '');
    setSelectedCategory(params.get('category') || 'all');
  }, [location.search]);

  // Build filter params and fetch page 1 whenever any filter changes.
  // No isFetchingMore guard here — the context's AbortController cancels stale
  // requests automatically, so we always kick off a fresh page-1 fetch.
  const buildParams = useCallback(() => {
    const priceParams = PRICE_RANGES[priceRange] || {};
    return {
      search:      debouncedSearchTerm || undefined,
      category:    selectedCategory !== 'all' ? selectedCategory : undefined,
      date_filter: dateFilter !== 'all' ? dateFilter : undefined,
      sort_by:     sortBy,
      ...priceParams,
    };
  }, [debouncedSearchTerm, selectedCategory, priceRange, dateFilter, sortBy]);

  useEffect(() => {
    fetchFilteredEvents(buildParams(), false);
  }, [buildParams, fetchFilteredEvents]);

  // Load next page via infinite scroll — only for append fetches.
  const loadMore = useCallback(() => {
    if (nextCursor && hasMore && !isFetchingMore && !isFilterLoading) {
      fetchFilteredEvents({ ...buildParams(), cursor: nextCursor }, true);
    }
  }, [nextCursor, hasMore, isFetchingMore, isFilterLoading, buildParams, fetchFilteredEvents]);

  useInfiniteScroll(sentinelRef, loadMore, hasMore, isFetchingMore || isFilterLoading);

  const hasActiveFilters = selectedCategory !== 'all' || priceRange !== 'all'
    || dateFilter !== 'all' || sortBy !== 'date-desc' || searchTerm !== '';

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setPriceRange('all');
    setDateFilter('all');
    setSortBy('date-desc');
  };

  const handleCreateEvent = async () => {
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
      
      await addEvent(eventData as Parameters<typeof addEvent>[0]);
      alert('Event submitted for approval!');
      setShowCreateModal(false);
      setNewEvent({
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
        extras: [],
      });
    } catch (err) {
      console.error('Failed to create event:', err);
    }
  };

  const addExtraField = () => {
    setNewEvent({
      ...newEvent,
      extras: [...newEvent.extras, { name: '', price: '', description: '' }]
    });
  };

  const updateExtraField = (index: number, field: string, value: string) => {
    const updatedExtras = [...newEvent.extras];
    (updatedExtras[index] as Record<string, string>)[field] = value;
    setNewEvent({ ...newEvent, extras: updatedExtras });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Discover Events</h1>
          {user && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-emerald-500 text-white px-6 py-2 rounded-xl font-semibold hover:bg-emerald-600 transition-colors flex items-center space-x-2 shadow-lg shadow-emerald-200"
            >
              <Plus className="w-5 h-5" />
              <span>Host Event</span>
            </button>
          )}
        </div>
        
        {/* Search and Filters */}
        <div className="grid md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          >
            {['all', 'music', 'theater', 'sports', 'comedy', 'conference', 'festival'].map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          >
            <option value="all">All Prices</option>
            <option value="0-25">Under $25</option>
            <option value="25-50">$25 – $50</option>
            <option value="50-100">$50 – $100</option>
            <option value="100+">$100+</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="tomorrow">Tomorrow</option>
            <option value="this-week">This Week</option>
            <option value="this-month">This Month</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <p className="text-gray-600">
            {pagedEvents.length > 0 ? `Showing ${pagedEvents.length} events` : 'No events found'}
            {searchTerm && ` for "${searchTerm}"`}
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-700 text-sm rounded-full hover:bg-emerald-100 transition-colors font-medium"
            >
              <XCircle className="w-3.5 h-3.5" /> Clear Filters
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-2 rounded-lg flex items-center space-x-2 text-sm font-medium transition-all ${
              viewMode === 'list' 
                ? 'bg-white text-emerald-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <List className="w-4 h-4" />
            <span>List</span>
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={`px-3 py-2 rounded-lg flex items-center space-x-2 text-sm font-medium transition-all ${
              viewMode === 'map' 
                ? 'bg-white text-emerald-600 shadow-sm' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Map</span>
          </button>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-3 py-2 bg-white rounded-lg border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        >
          <option value="date-desc">Date: Newest First</option>
          <option value="date-asc">Date: Oldest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating-desc">Rating: Highest First</option>
        </select>
      </div>

      {/* View Rendering */}
      {viewMode === 'map' ? (
        <EventMap events={pagedEvents} />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

        {pagedEvents.map((event) => (
          <div
            key={event.id}
            className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group"
          >
            <div className="relative">
              <img
                src={event.image}
                alt={event.title}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              
              {/* Category Badge */}
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-700 text-sm font-medium rounded-full">
                  {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
                </span>
              </div>
              
              {/* Rating */}
              <div className="absolute top-4 right-4 flex items-center space-x-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
                <Star className="w-4 h-4 text-yellow-500 fill-current" />
                <span className="text-sm font-medium text-gray-700">{event.rating}</span>
              </div>
              
              {/* Favorite Button */}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  toggleFavorite(event.id);
                }}
                className="absolute bottom-4 right-4 w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
              >
                <Heart
                  className={`w-5 h-5 ${
                    favorites.includes(event.id)
                      ? 'text-red-500 fill-current'
                      : 'text-gray-600'
                  }`}
                />
              </button>
            </div>
            
            <div className="p-6">
              <h3 className="font-bold text-xl text-gray-800 mb-2 group-hover:text-emerald-600 transition-colors">
                {event.title}
              </h3>
              
              <p className="text-gray-600 mb-4 line-clamp-2">
                {event.description}
              </p>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center space-x-2 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">{event.date} • {event.time}</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span className="text-sm">{event.venue}, {event.location}</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm text-gray-500">Starting from</span>
                  <p className="text-2xl font-bold text-emerald-600">${event.price}</p>
                </div>
                <Link
                  to={`/events/${event.id}`}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg font-medium"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Infinite scroll sentinel + bottom feedback */}
      {/*
        Sentinel is only rendered while there are more pages to load so the
        IntersectionObserver can't fire erroneously when the list is exhausted.
        A separate full-width loading overlay covers the initial / filter fetch.
      */}
      {hasMore && !isFilterLoading && (
        <div ref={sentinelRef} className="py-4 flex justify-center">
          {isFetchingMore && (
            <div className="flex items-center gap-3 text-gray-500">
              <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Loading more events...</span>
            </div>
          )}
        </div>
      )}

      {/* Stable "all done" message — only once filter load is settled */}
      {!isFilterLoading && !hasMore && pagedEvents.length > 0 && (
        <p className="py-4 text-center text-sm text-gray-400">You've seen all events</p>
      )}

      {/* Filter / initial loading skeleton */}
      {isFilterLoading && (
        <div className="flex justify-center py-12">
          <div className="flex items-center gap-3 text-gray-500">
            <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Loading events...</span>
          </div>
        </div>
      )}

      {/* No Results */}
      {pagedEvents.length === 0 && !isFilterLoading && !isFetchingMore && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No events found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search criteria or filters</p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="px-6 py-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors"
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Host New Event</h2>
              <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600">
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
                    placeholder="e.g. Community Center"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={newEvent.location}
                    onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                    className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. City, State"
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
                  placeholder="Paste image URL here"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 rounded-xl focus:ring-2 focus:ring-emerald-500 h-24"
                  placeholder="Provide a detailed description of your event..."
                />
              </div>

              <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-2xl">
                <input
                  type="checkbox"
                  id="userHasSeats"
                  checked={newEvent.has_assigned_seats}
                  onChange={(e) => setNewEvent({ ...newEvent, has_assigned_seats: e.target.checked })}
                  className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500"
                />
                <label htmlFor="userHasSeats" className="text-sm font-medium text-gray-700">
                  Enable Assigned Seating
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
                        placeholder="Name (e.g. Coffee)"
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
                          setNewEvent({...newEvent, extras: updated});
                        }}
                        className="absolute -top-2 -right-2 bg-white rounded-full shadow-md p-1 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex space-x-4 pt-4">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-2xl font-bold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateEvent}
                  className="flex-1 py-3 bg-emerald-500 text-white rounded-2xl font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-200"
                >
                  Submit for Approval
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventsPage;