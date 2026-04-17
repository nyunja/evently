import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, MapPin, Clock, Star, Heart, Users, Play, 
  ChevronLeft, Plus, Minus, ShoppingCart, Ticket,
  Coffee, Utensils, Gift
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { useUser } from '../context/UserContext';

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { events, updateEventStatus } = useEvents();
  const { favorites, toggleFavorite, user } = useUser();
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<{ [key: string]: number }>({});
  
  const currentEvent = events.find(e => e.id.toString() === id?.toString());

  // Use a fallback or the real event data
  const event = currentEvent || {
    id: id || '1',
    title: 'Loading...',
    date: '',
    time: '',
    venue: '',
    location: '',
    image: 'https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg',
    category: 'Music',
    price: 0,
    rating: 0,
    description: '',
    capacity: 0,
    availableSeats: 0,
    status: 'approved' as const,
    organizer_name: 'Loading...',
    organizer_avatar: ''
  };


  const extras = [
    {
      id: 'popcorn-cola',
      name: 'Popcorn & Cola',
      description: 'Salt medium',
      price: 10,
      image: '🍿',
    },
    {
      id: 'snacks-drink',
      name: 'Popcorn & Chips',  
      description: 'Cheese medium',
      price: 12,
      image: '🥤',
    },
    {
      id: 'premium-package',
      name: 'Premium Package',
      description: 'VIP experience',
      price: 25,
      image: '🎁',
    },
  ];

  const relatedEvents = [
    {
      id: '2',
      title: 'Jazz Night',
      image: 'https://images.pexels.com/photos/167636/pexels-photo-167636.jpeg',
      category: 'Music',
      rating: 4.6,
    },
    {
      id: '3', 
      title: 'Comedy Show',
      image: 'https://images.pexels.com/photos/713149/pexels-photo-713149.jpeg',
      category: 'Comedy',
      rating: 4.5,
    },
    {
      id: '4',
      title: 'Art Exhibition', 
      image: 'https://images.pexels.com/photos/1028638/pexels-photo-1028638.jpeg',
      category: 'Art',
      rating: 4.9,
    },
  ];

  // Generate seating map
  const generateSeatingMap = () => {
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
    const seatsPerRow = 12;
    const seats = [];
    
    for (let row of rows) {
      for (let i = 1; i <= seatsPerRow; i++) {
        const seatId = `${row}${i}`;
        const isReserved = Math.random() < 0.3; // 30% chance of being reserved
        const isSelected = selectedSeats.includes(seatId);
        seats.push({
          id: seatId,
          row: row,
          number: i,
          isReserved,
          isSelected,
          isVIP: row <= 'B', // First two rows are VIP
        });
      }
    }
    return seats;
  };

  const seats = generateSeatingMap();

  const handleSeatClick = (seatId: string) => {
    const seat = seats.find(s => s.id === seatId);
    if (seat?.isReserved) return;

    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId);
      } else if (prev.length < ticketQuantity) {
        return [...prev, seatId];
      }
      return prev;
    });
  };

  const handleExtraChange = (extraId: string, quantity: number) => {
    setSelectedExtras(prev => ({
      ...prev,
      [extraId]: Math.max(0, quantity),
    }));
  };

  const totalExtrasPrice = Object.entries(selectedExtras).reduce(
    (total, [extraId, quantity]) => {
      const extra = extras.find(e => e.id === extraId);
      return total + (extra ? extra.price * quantity : 0);
    },
    0
  );

  const totalPrice = (event.price * ticketQuantity) + totalExtrasPrice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Back Button */}
        <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-6 bg-white rounded-2xl p-3 shadow-sm">
          <ChevronLeft className="w-5 h-5" />
          <span>Back to Events</span>
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Event Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Event Banner */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-lg">
              <div className="relative">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-80 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                
                {/* Play Button */}
                <button className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-all">
                  <Play className="w-8 h-8 text-white ml-1" />
                </button>
                
                {/* Category & Rating */}
                <div className="absolute top-6 left-6">
                  <span className="px-4 py-2 bg-white/90 backdrop-blur-sm text-gray-700 rounded-full font-medium">
                    {event.category}
                  </span>
                </div>
                
                <div className="absolute top-6 right-6 flex items-center space-x-3">
                  <div className="flex items-center space-x-1 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-full">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="font-medium text-gray-700">{event.rating}</span>
                  </div>
                  <button
                    onClick={() => toggleFavorite(event.id)}
                    className="w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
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

                {/* Event Info Overlay */}
                <div className="absolute bottom-6 left-6 text-white">
                  <h1 className="text-4xl font-bold mb-2">{event.title}</h1>
                  <div className="flex items-center space-x-4 text-white/90">
                    <span>{event.date}</span>
                    <span>•</span>
                    <span>{event.time}</span>
                    <span>•</span>
                    <span>{event.venue}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Event Information */}
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Event Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Calendar className="w-5 h-5" />
                      <span>{event.date}, {event.time}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <MapPin className="w-5 h-5" />
                      <span>{event.venue}, {event.location}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Users className="w-5 h-5" />
                      <span>{event.availableSeats} seats available</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-4">About</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">
                    {event.description || 'No description available for this event.'}
                  </p>
                  
                  <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Organized by
                  </h4>
                  <div className="flex items-center space-x-3 p-4 bg-emerald-50 rounded-2xl">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center overflow-hidden">
                      {event.organizer_avatar ? (
                        <img src={event.organizer_avatar} alt={event.organizer_name} className="w-full h-full object-cover" />
                      ) : (
                        <Users className="text-emerald-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{event.organizer_name || 'System Admin'}</p>
                      <p className="text-sm text-gray-500">Event Organizer</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Seating Map */}
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Select Your Seats</h3>
              
              {/* Stage */}
              <div className="mb-8">
                <div className="w-full h-12 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-white font-semibold">
                  STAGE
                </div>
              </div>

              {/* Seating Grid */}
              <div className="space-y-3 mb-6">
                {['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].map((row) => (
                  <div key={row} className="flex items-center space-x-2">
                    <span className="w-6 text-center font-medium text-gray-600">{row}</span>
                    <div className="flex space-x-1">
                      {Array.from({ length: 12 }, (_, i) => {
                        const seatId = `${row}${i + 1}`;
                        const seat = seats.find(s => s.id === seatId);
                        return (
                          <button
                            key={seatId}
                            onClick={() => handleSeatClick(seatId)}
                            disabled={seat?.isReserved}
                            className={`
                              w-8 h-8 rounded-lg text-xs font-medium transition-all
                              ${seat?.isReserved 
                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                : seat?.isSelected
                                ? 'bg-emerald-500 text-white shadow-lg'
                                : seat?.isVIP
                                ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                : 'bg-gray-100 text-gray-600 hover:bg-emerald-100 hover:text-emerald-700'
                              }
                            `}
                          >
                            {i + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-gray-100 rounded"></div>
                  <span className="text-gray-600">Available</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-emerald-500 rounded"></div>
                  <span className="text-gray-600">Selected</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-gray-200 rounded"></div>
                  <span className="text-gray-600">Reserved</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 bg-amber-100 rounded"></div>
                  <span className="text-gray-600">VIP</span>
                </div>
              </div>
            </div>

            {/* Extras */}
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Add Extras</h3>
              <div className="grid md:grid-cols-2 gap-6">
                {extras.map((extra) => (
                  <div key={extra.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                    <div className="flex items-center space-x-4">
                      <div className="text-4xl">{extra.image}</div>
                      <div>
                        <h4 className="font-semibold text-gray-800">{extra.name}</h4>
                        <p className="text-sm text-gray-600">{extra.description}</p>
                        <p className="font-bold text-emerald-600">${extra.price}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleExtraChange(extra.id, (selectedExtras[extra.id] || 0) - 1)}
                        className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
                      >
                        <Minus className="w-4 h-4 text-gray-600" />
                      </button>
                      <span className="w-8 text-center font-medium">
                        {selectedExtras[extra.id] || 0}
                      </span>
                      <button
                        onClick={() => handleExtraChange(extra.id, (selectedExtras[extra.id] || 0) + 1)}
                        className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Related Events */}
            <div className="bg-white rounded-3xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-6">You Might Also Like</h3>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedEvents.map((relatedEvent) => (
                  <Link
                    key={relatedEvent.id}
                    to={`/events/${relatedEvent.id}`}
                    className="group"
                  >
                    <div className="bg-gray-50 rounded-2xl overflow-hidden hover:shadow-lg transition-all">
                      <img
                        src={relatedEvent.image}
                        alt={relatedEvent.title}
                        className="w-full h-32 object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">
                            {relatedEvent.category}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500 fill-current" />
                            <span className="text-xs text-gray-600">{relatedEvent.rating}</span>
                          </div>
                        </div>
                        <h4 className="font-semibold text-gray-800 group-hover:text-emerald-600 transition-colors">
                          {relatedEvent.title}
                        </h4>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Booking Panel */}
          <div className="space-y-6">
            {/* Booking Card */}
            <div className="bg-white rounded-3xl p-6 shadow-lg sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">{event.title}</h3>
                  <p className="text-emerald-600 font-medium">{event.date}, {event.time}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Hall:</p>
                  <p className="font-semibold text-gray-800">{event.venue}</p>
                </div>
              </div>

              {/* Ticket Quantity */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Tickets
                </label>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setTicketQuantity(Math.max(1, ticketQuantity - 1))}
                    className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <Minus className="w-4 h-4 text-gray-600" />
                  </button>
                  <span className="text-xl font-semibold w-8 text-center">{ticketQuantity}</span>
                  <button
                    onClick={() => setTicketQuantity(ticketQuantity + 1)}
                    className="w-10 h-10 bg-emerald-500 text-white rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Selected Seats */}
              {selectedSeats.length > 0 && (
                <div className="mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-2">Selected Seats:</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map((seatId) => (
                      <span
                        key={seatId}
                        className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium"
                      >
                        {seatId}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tickets ({ticketQuantity}x)</span>
                    <span className="font-medium">${event.price * ticketQuantity}</span>
                  </div>
                  {totalExtrasPrice > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Extras</span>
                      <span className="font-medium">${totalExtrasPrice}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-emerald-600">${totalPrice}</span>
                  </div>
                </div>
              </div>

              {/* Buy Button */}
              <Link
                to={`/checkout/${event.id}?tickets=${ticketQuantity}&seats=${selectedSeats.join(',')}&total=${totalPrice}`}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 rounded-2xl font-semibold text-lg hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                <Ticket className="w-5 h-5" />
                <span>Buy Tickets</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetailPage;