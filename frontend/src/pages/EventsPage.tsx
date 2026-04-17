import React, { useState } from 'react';
import { Search, Filter, Calendar, MapPin, Star, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEvents } from '../context/EventContext';
import { useUser } from '../context/UserContext';

const EventsPage: React.FC = () => {
  const { events } = useEvents();
  const { favorites, toggleFavorite } = useUser();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  const categories = ['all', 'music', 'theater', 'sports', 'comedy', 'conference', 'festival'];
  const priceRanges = [
    { value: 'all', label: 'All Prices' },
    { value: '0-25', label: 'Under $25' },
    { value: '25-50', label: '$25 - $50' },
    { value: '50-100', label: '$50 - $100' },
    { value: '100+', label: '$100+' },
  ];

  const mockEvents = [
    {
      id: '1',
      title: 'Summer Music Festival',
      date: 'July 15, 2024',
      time: '18:00',
      venue: 'Central Park',
      location: 'New York, NY',
      image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
      category: 'music',
      price: 45,
      rating: 4.8,
      description: 'Join us for an unforgettable evening of live music.',
    },
    {
      id: '2',
      title: 'Broadway Musical',
      date: 'July 20, 2024',
      time: '20:00',
      venue: 'Broadway Theater',
      location: 'New York, NY',
      image: 'https://images.pexels.com/photos/3822864/pexels-photo-3822864.jpeg',
      category: 'theater',
      price: 85,
      rating: 4.9,
      description: 'Experience the magic of Broadway.',
    },
    {
      id: '3',
      title: 'Tech Conference 2024',
      date: 'August 5, 2024',
      time: '09:00',
      venue: 'Convention Center',
      location: 'San Francisco, CA',
      image: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
      category: 'conference',
      price: 120,
      rating: 4.7,
      description: 'Latest trends in technology.',
    },
    {
      id: '4',
      title: 'Jazz Night',
      date: 'July 18, 2024',
      time: '21:00',
      venue: 'Blue Note',
      location: 'New York, NY',
      image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
      category: 'music',
      price: 35,
      rating: 4.6,
      description: 'Smooth jazz in an intimate setting.',
    },
    {
      id: '5',
      title: 'Comedy Show',
      date: 'July 22, 2024',
      time: '20:30',
      venue: 'Comedy Club',
      location: 'Los Angeles, CA',
      image: 'https://images.pexels.com/photos/713149/pexels-photo-713149.jpeg',
      category: 'comedy',
      price: 25,
      rating: 4.5,
      description: 'Stand-up comedy night.',
    },
    {
      id: '6',
      title: 'Art Festival',
      date: 'August 10, 2024',
      time: '10:00',
      venue: 'City Park',
      location: 'Chicago, IL',
      image: 'https://images.pexels.com/photos/1028638/pexels-photo-1028638.jpeg',
      category: 'festival',
      price: 15,
      rating: 4.8,
      description: 'Local artists showcase their work.',
    },
  ];

  const filteredEvents = mockEvents.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.venue.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
    
    const matchesPrice = priceRange === 'all' || 
      (priceRange === '0-25' && event.price < 25) ||
      (priceRange === '25-50' && event.price >= 25 && event.price < 50) ||
      (priceRange === '50-100' && event.price >= 50 && event.price < 100) ||
      (priceRange === '100+' && event.price >= 100);

    return matchesSearch && matchesCategory && matchesPrice;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Discover Events</h1>
        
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
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
          
          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            className="px-4 py-3 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
          >
            {priceRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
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
        <p className="text-gray-600">
          Found {filteredEvents.length} events
          {searchTerm && ` for "${searchTerm}"`}
        </p>
        <div className="flex items-center space-x-4">
          <select className="px-3 py-2 bg-white rounded-lg border border-gray-200 text-sm">
            <option>Sort by Date</option>
            <option>Sort by Price</option>
            <option>Sort by Rating</option>
            <option>Sort by Distance</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((event) => (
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

      {/* No Results */}
      {filteredEvents.length === 0 && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No events found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search criteria or filters</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setPriceRange('all');
              setDateFilter('all');
            }}
            className="px-6 py-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default EventsPage;