import React, { useState } from 'react';
import { Calendar, MapPin, Clock, Star, Play, Ticket, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const featuredEvents = [
    {
      id: '1',
      title: 'Summer Music Festival',
      date: 'July 15, 2024',
      time: '18:00',
      venue: 'Central Park',
      location: 'New York, NY',
      image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
      category: 'Music',
      price: 45,
      description: 'Join us for an unforgettable evening of live music featuring top artists from around the world.',
    },
    {
      id: '2',
      title: 'Tech Conference 2024',
      date: 'August 22, 2024',
      time: '09:00',
      venue: 'Convention Center',
      location: 'San Francisco, CA',
      image: 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg',
      category: 'Conference',
      price: 120,
      description: 'Discover the latest in technology with industry leaders and innovative startups.',
    },
    {
      id: '3',
      title: 'Broadway Show',
      date: 'September 10, 2024',
      time: '20:00',
      venue: 'Theatre District',
      location: 'New York, NY',
      image: 'https://images.pexels.com/photos/3822864/pexels-photo-3822864.jpeg',
      category: 'Theater',
      price: 85,
      description: 'Experience the magic of Broadway with this acclaimed musical production.',
    },
  ];

  const categories = [
    { name: 'Music', icon: '🎵', count: 124, color: 'from-purple-400 to-pink-500' },
    { name: 'Theater', icon: '🎭', count: 45, color: 'from-blue-400 to-indigo-500' },
    { name: 'Sports', icon: '⚽', count: 67, color: 'from-green-400 to-emerald-500' },
    { name: 'Comedy', icon: '😂', count: 23, color: 'from-yellow-400 to-orange-500' },
    { name: 'Conference', icon: '🎯', count: 89, color: 'from-teal-400 to-cyan-500' },
    { name: 'Festival', icon: '🎪', count: 34, color: 'from-rose-400 to-red-500' },
  ];

  const upcomingEvents = [
    {
      id: '4',
      title: 'Jazz Night',
      date: 'Tonight',
      time: '21:00',
      venue: 'Blue Note',
      image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
      category: 'Music',
      rating: 4.8,
      price: 35,
    },
    {
      id: '5',
      title: 'Stand-up Comedy',
      date: 'Tomorrow',
      time: '20:30',
      venue: 'Comedy Club',
      image: 'https://images.pexels.com/photos/713149/pexels-photo-713149.jpeg',
      category: 'Comedy',
      rating: 4.6,
      price: 25,
    },
    {
      id: '6',
      title: 'Art Exhibition',
      date: 'This Weekend',
      time: '10:00',
      venue: 'Modern Gallery',
      image: 'https://images.pexels.com/photos/1028638/pexels-photo-1028638.jpeg',
      category: 'Art',
      rating: 4.9,
      price: 15,
    },
    {
      id: '7',
      title: 'Food Festival',
      date: 'Next Week',
      time: '12:00',
      venue: 'City Square',
      image: 'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
      category: 'Food',
      rating: 4.7,
      price: 20,
    },
  ];

  const nextFeatured = () => {
    setFeaturedIndex((prev) => (prev + 1) % featuredEvents.length);
  };

  const prevFeatured = () => {
    setFeaturedIndex((prev) => (prev - 1 + featuredEvents.length) % featuredEvents.length);
  };

  const currentEvent = featuredEvents[featuredIndex];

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