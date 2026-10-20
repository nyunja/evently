import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, MapPin, Star, Heart, Users, Play, 
  ChevronLeft, Plus, Minus, Ticket
} from 'lucide-react';
import { useEvents, Event, EventExtra, EventSeat } from '../context/EventContext';
import { useUser } from '../context/UserContext';
import AddToCalendar from '../components/AddToCalendar';
import api from '../services/api';
import { DetailSkeleton } from '../components/Skeleton';

const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { favorites, toggleFavorite } = useUser();
  const { fetchEventById } = useEvents();
  const [eventDetails, setEventDetails] = useState<Event | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<{ [key: string]: number }>({});
  const [loading, setLoading] = useState(true);
  const [recommendedEvents, setRecommendedEvents] = useState<Event[]>([]);

  useEffect(() => {
    const loadEvent = async () => {
      if (id) {
        const data = await fetchEventById(id);
        setEventDetails(data);
        setLoading(false);
      }
    };
    
    const loadRecommendations = async () => {
      if (id) {
        try {
          const res = await api.get(`/events/${id}/recommended?limit=3`);
          setRecommendedEvents(res.data);
        } catch (error) {
          console.error("Failed to load recommendations", error);
        }
      }
    };

    loadEvent();
    loadRecommendations();
  }, [id, fetchEventById]);

  // Derived data — evaluated every render but safely guarded inside useMemo
  const extras = useMemo(() => eventDetails?.extras || [], [eventDetails?.extras]);
  const seats = useMemo(() => eventDetails?.seats || [], [eventDetails?.seats]);

  // MUST be above any early return to satisfy Rules of Hooks
  const seatsByLabel = useMemo(() => {
    const map: { [key: string]: EventSeat } = {};
    seats.forEach((s: EventSeat) => {
      map[s.seat_label] = s;
    });
    return map;
  }, [seats]);

  if (loading || !eventDetails) {
    return <DetailSkeleton />;
  }

  const event = eventDetails;

  const handleSeatClick = (seatLabel: string) => {
    const seat = seatsByLabel[seatLabel];
    if (seat?.is_reserved) return;

    setSelectedSeats(prev => {
      if (prev.includes(seatLabel)) {
        return prev.filter(label => label !== seatLabel);
      } else if (prev.length < ticketQuantity) {
        return [...prev, seatLabel];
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
    (total, [extraName, quantity]) => {
      const extra = extras.find((e: EventExtra) => e.name === extraName);
      return total + (extra ? Number(extra.price) * quantity : 0);
    },
    0
  );

  const selectedExtrasList = Object.entries(selectedExtras)
    .filter(([, q]) => q > 0)
    .map(([name, q]) => ({
      name,
      quantity: q,
      price: extras.find((e: EventExtra) => e.name === name)?.price || 0
    }));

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
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 text-gray-600">
                        <Calendar className="w-5 h-5" />
                        <span>{event.date}, {event.time}</span>
                      </div>
                      <AddToCalendar event={event} />
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <MapPin className="w-5 h-5" />
                      <span>{event.venue}, {event.location}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-gray-600">
                      <Users className="w-5 h-5" />
                      <span>{event.available_seats} seats available</span>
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

            {event.has_assigned_seats && (
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Select Your Seats</h3>
                
                <div className="mb-8">
                  <div className="w-full h-12 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-white font-semibold">
                    STAGE
                  </div>
                </div>

                <div className="grid grid-cols-10 gap-2 mb-8 justify-items-center">
                  {seats.map((seat: EventSeat) => (
                    <button
                      key={seat.id}
                      onClick={() => handleSeatClick(seat.seat_label)}
                      disabled={seat.is_reserved}
                      className={`
                        w-10 h-10 rounded-xl text-xs font-bold transition-all
                        ${seat.is_reserved 
                          ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : selectedSeats.includes(seat.seat_label)
                          ? 'bg-emerald-500 text-white shadow-lg'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100'
                        }
                      `}
                    >
                      {seat.seat_label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-emerald-50 border border-emerald-100 rounded"></div>
                    <span className="text-gray-600">Available</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-emerald-500 rounded"></div>
                    <span className="text-gray-600">Selected</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-gray-100 rounded"></div>
                    <span className="text-gray-600">Reserved</span>
                  </div>
                </div>
              </div>
            )}

            {extras.length > 0 && (
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Add Extras</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {extras.map((extra: EventExtra) => (
                    <div key={extra.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <div className="flex items-center space-x-4">
                        <div className="text-4xl">{extra.icon || '🥤'}</div>
                        <div>
                          <h4 className="font-semibold text-gray-800">{extra.name}</h4>
                          <p className="text-sm text-gray-600">{extra.description}</p>
                          <p className="font-bold text-emerald-600">${extra.price}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleExtraChange(extra.name, (selectedExtras[extra.name] || 0) - 1)}
                          className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow"
                        >
                          <Minus className="w-4 h-4 text-gray-600" />
                        </button>
                        <span className="w-8 text-center font-medium">
                          {selectedExtras[extra.name] || 0}
                        </span>
                        <button
                          onClick={() => handleExtraChange(extra.name, (selectedExtras[extra.name] || 0) + 1)}
                          className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center hover:bg-emerald-600 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Events */}
            {recommendedEvents.length > 0 && (
              <div className="bg-white rounded-3xl p-8 shadow-lg">
                <h3 className="text-xl font-bold text-gray-800 mb-6">You Might Also Like</h3>
                <div className="grid md:grid-cols-3 gap-6">
                  {recommendedEvents.map((relatedEvent) => (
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
            )}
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
                to={`/checkout/${event.id}?tickets=${ticketQuantity}&seats=${selectedSeats.join(',')}&extras=${encodeURIComponent(JSON.stringify(selectedExtrasList.map(({ name, quantity }) => ({ name, quantity }))))}`}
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