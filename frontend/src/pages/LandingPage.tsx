import React, { useState } from 'react';
import { Calendar, MapPin, Clock, Star, Play, Ticket, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEvents } from '../context/EventContext';

import { FeaturedSkeleton, CardSkeleton } from '../components/Skeleton';

const LandingPage: React.FC = () => {
  const { events, loading, error } = useEvents();
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const featuredEvents = events.slice(0, 3);
  const upcomingEvents = events.slice(3, 7);

  const categories = [
    { name: 'Music', icon: '🎵', color: 'from-purple-400 to-pink-500' },
    { name: 'Theater', icon: '🎭', color: 'from-blue-400 to-indigo-500' },
    { name: 'Sports', icon: '⚽', color: 'from-green-400 to-emerald-500' },
    { name: 'Comedy', icon: '😂', color: 'from-yellow-400 to-orange-500' },
    { name: 'Conference', icon: '🎯', color: 'from-teal-400 to-cyan-500' },
    { name: 'Festival', icon: '🎪', color: 'from-rose-400 to-red-500' },
  ].map(cat => ({
    ...cat,
    count: events.filter(e => e.category.toLowerCase() === cat.name.toLowerCase()).length
  }));


  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        {/* Featured Event Skeleton */}
        <FeaturedSkeleton />

        {/* Categories loading preview */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Browse Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <div key={num} className="bg-slate-200 h-28 rounded-2xl animate-pulse" />
            ))}
          </div>
        </div>

        {/* Upcoming Events Skeletons */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Happening Soon</h2>
            <div className="w-16 h-5 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((num) => (
              <CardSkeleton key={num} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    const errorMessage = typeof error === 'string' ? error : 'An unexpected error occurred';
    const is404 = errorMessage.includes('404') || errorMessage.toLowerCase().includes('not found');
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 px-4 text-center">
        <div className={`p-4 ${is404 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'} rounded-full`}>
          <Calendar className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">
          {is404 ? 'No Events Scheduled Yet' : 'Oops! Something went wrong'}
        </h2>
        <p className="text-gray-500 max-w-md">
          {is404 
            ? "We couldn't find any upcoming events on the server. If this is a new deployment, the server might still be initializing or running database migrations." 
            : errorMessage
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

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 px-4 text-center">
        <div className="p-4 bg-gray-100 rounded-full">
          <Calendar className="w-8 h-8 text-gray-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">No events found</h2>
        <p className="text-gray-600">Check back later for exciting new events!</p>
      </div>
    );
  }

  const nextFeatured = () => {
    setFeaturedIndex((prev) => (prev + 1) % featuredEvents.length);
  };

  const prevFeatured = () => {
    setFeaturedIndex((prev) => (prev - 1 + featuredEvents.length) % featuredEvents.length);
  };

  const currentEvent = featuredEvents[featuredIndex];

  if (!currentEvent) return null;

  return (
    <div className="space-y-8">
      {/* Featured Event */}
      <div className="relative bg-white rounded-3xl p-8 shadow-lg overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <div className="flex items-center space-x-2">
              <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                {currentEvent.category}
              </span>
              <span className="text-gray-500 text-sm">Featured</span>
            </div>
            
            <h1 className="text-4xl font-bold text-gray-800 leading-tight">
              {currentEvent.title}
            </h1>
            
            <p className="text-gray-600 text-lg leading-relaxed">
              {currentEvent.description}
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar className="w-5 h-5" />
                <span>{currentEvent.date}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <Clock className="w-5 h-5" />
                <span>{currentEvent.time}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <MapPin className="w-5 h-5" />
                <span>{currentEvent.venue}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <span className="font-semibold text-emerald-600">${currentEvent.price}</span>
              </div>
            </div>
            
            <div className="flex space-x-4">
              <button className="flex items-center space-x-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors">
                <Play className="w-5 h-5" />
                <span>Watch Trailer</span>
              </button>
              <Link
                to={`/events/${currentEvent.id}`}
                className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg"
              >
                <Ticket className="w-5 h-5" />
                <span>Buy Tickets</span>
              </Link>
            </div>
          </div>
          
          <div className="relative">
            <img
              src={currentEvent.image}
              alt={currentEvent.title}
              className="w-full h-96 object-cover rounded-2xl shadow-xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl" />
          </div>
        </div>
        
        {/* Navigation */}
        <div className="absolute top-1/2 left-4 transform -translate-y-1/2">
          <button
            onClick={prevFeatured}
            className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
          >
            <ChevronLeft className="w-6 h-6 text-gray-700" />
          </button>
        </div>
        <div className="absolute top-1/2 right-4 transform -translate-y-1/2">
          <button
            onClick={nextFeatured}
            className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg"
          >
            <ChevronRight className="w-6 h-6 text-gray-700" />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Browse Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={`/events?category=${category.name.toLowerCase()}`}
              className="group"
            >
              <div className={`
                bg-gradient-to-br ${category.color} p-6 rounded-2xl text-white shadow-lg
                group-hover:scale-105 transition-transform duration-200
              `}>
                <div className="text-3xl mb-2">{category.icon}</div>
                <h3 className="font-semibold text-lg">{category.name}</h3>
                <p className="text-white/80 text-sm">{category.count} events</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Happening Soon</h2>
          <Link
            to="/events"
            className="text-emerald-600 hover:text-emerald-700 font-medium"
          >
            View All
          </Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {upcomingEvents.map((event) => (
            <Link
              key={event.id}
              to={`/events/${event.id}`}
              className="group bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <div className="relative">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-2 py-1 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium rounded-full">
                    {event.category}
                  </span>
                </div>
                <div className="absolute top-4 right-4 flex items-center space-x-1 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full">
                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                  <span className="text-xs font-medium text-gray-700">{event.rating}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 mb-2 group-hover:text-emerald-600 transition-colors">
                  {event.title}
                </h3>
                <div className="space-y-1 text-sm text-gray-600">
                  <p>{event.date} • {event.time}</p>
                  <p>{event.venue}</p>
                  <p className="font-semibold text-emerald-600">${event.price}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;