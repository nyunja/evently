import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, CreditCard, Smartphone, Wallet,
  MapPin, Calendar, Clock, Check, QrCode
} from 'lucide-react';
import { useUser, Booking } from '../context/UserContext';
import { useEvents, Event } from '../context/EventContext';
import api from '../services/api';

const CheckoutPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, addBooking } = useUser();
  const { fetchEventById } = useEvents();
  interface SelectedExtra {
    name: string;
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

  const [eventDetails, setEventDetails] = useState<Event | null>(null);
  const [idempotencyKey] = useState(() => 'idem-' + Date.now() + '-' + Math.random().toString(36).substring(2, 11));
  const [reservationId, setReservationId] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [bookingResult, setBookingResult] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    name: ''
  });

  // Get checkout data from URL params. The total is never read from the URL;
  // it is always derived from the event and its extras catalogue.
  const ticketQuantity = useMemo(() => parseInt(searchParams.get('tickets') || '1'), [searchParams]);
  const selectedSeats = useMemo(() => searchParams.get('seats')?.split(',').filter(s => s) || [], [searchParams]);
  const extrasParam = searchParams.get('extras');
  const selectedExtras = useMemo<SelectedExtra[]>(() => {
    if (!extrasParam) return [];
    try {
      const parsed = JSON.parse(decodeURIComponent(extrasParam));
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((extra: { name?: unknown; quantity?: unknown }) => ({
          name: String(extra.name || ''),
          quantity: Math.max(0, Number(extra.quantity) || 0),
        }))
        .filter((extra) => extra.name && extra.quantity > 0);
    } catch {
      return [];
    }
  }, [extrasParam]);

  const ticketSubtotal = eventDetails ? Number(eventDetails.price) * ticketQuantity : 0;
  const extrasSubtotal = selectedExtras.reduce((sum, selected) => {
    const extra = eventDetails?.extras?.find((item) => item.name === selected.name);
    return sum + (extra ? Number(extra.price) * selected.quantity : 0);
  }, 0);
  const totalPrice = Math.round((ticketSubtotal + extrasSubtotal) * 100) / 100;

  useEffect(() => {
    const initReservation = async () => {
      if (!eventId) return;
      try {
        setError(null);
        setIsProcessing(true);
        const data = await fetchEventById(eventId);
        setEventDetails(data);

        // Initiate backend reservation
        const res = await api.post('/bookings/reserve', {
          eventId: parseInt(eventId),
          quantity: ticketQuantity,
          selectedSeats
        });
        setReservationId(res.data.id);
        
        // Calculate initial time left in seconds
        const expiry = new Date(res.data.expiresAt).getTime();
        const initialSeconds = Math.max(0, Math.floor((expiry - Date.now()) / 1000));
        setTimeLeft(initialSeconds);
      } catch (err) {
        const errorObj = err as AxiosErrorLike;
        setError(errorObj.response?.data?.error || 'Failed to hold seats/tickets. Please try again.');
      } finally {
        setIsProcessing(false);
      }
    };

    initReservation();
  }, [eventId, fetchEventById, ticketQuantity, selectedSeats]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) {
      if (timeLeft === 0) {
        setError('Reservation expired. Please refresh the page to reserve tickets again.');
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(timer);
          setError('Reservation expired. Please refresh the page to reserve tickets again.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const event = eventDetails || {
    title: 'Loading...',
    image: '',
    date: '',
    time: '',
    venue: '',
  };

  const handlePayment = async () => {
    if (timeLeft !== null && timeLeft <= 0) {
      setError('Your reservation has expired. Please refresh the page to reserve tickets again.');
      return;
    }
    if (!reservationId) {
      setError('No active ticket reservation found. Please refresh the page.');
      return;
    }
    if (paymentMethod === 'wallet' && (user?.balance || 0) < totalPrice) {
      setError('Insufficient wallet balance');
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      // 1. Process payment (mock for card/phone, but wallet is handled by backend)
      if (paymentMethod !== 'wallet') {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      // 2. Create booking on backend using reservationId. The server computes
      // the authoritative total; no price is sent from the client.
      const response = await api.post('/bookings', {
        reservationId,
        extras: selectedExtras,
        idempotencyKey
      });
      
      setBookingResult(response.data);
      addBooking(response.data);
      setIsComplete(true);
    } catch (err) {
      const errorObj = err as AxiosErrorLike;
      setError(errorObj.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-3xl p-8 shadow-lg text-center">
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-10 h-10 text-emerald-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Booking Confirmed!</h1>
            <p className="text-gray-600 mb-8">Your tickets have been sent to your email</p>
            
            <div className="bg-gray-50 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-center mb-4">
                <QrCode className="w-16 h-16 text-emerald-500" />
              </div>
              <p className="text-sm text-gray-600 mb-2">Booking Reference</p>
              <p className="font-mono font-bold text-lg">#{bookingResult?.qrCode || 'BK-123456'}</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between">
                <span className="text-gray-600">Event</span>
                <span className="font-medium">{event.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date & Time</span>
                <span className="font-medium">{event.date}, {event.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Venue</span>
                <span className="font-medium">{event.venue}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Seats</span>
                <span className="font-medium">{selectedSeats.join(', ')}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => navigate('/profile')}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-3 rounded-2xl font-semibold hover:from-emerald-600 hover:to-teal-700 transition-all"
              >
                View My Tickets
              </button>
              <button
                onClick={() => navigate('/events')}
                className="w-full bg-gray-100 text-gray-700 py-3 rounded-2xl font-semibold hover:bg-gray-200 transition-colors"
              >
                Browse More Events
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 bg-white rounded-2xl p-3 shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Checkout</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Method */}
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Payment Method</h2>
              
              <div className="grid grid-cols-3 gap-4 mb-6">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    paymentMethod === 'card'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <CreditCard className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm font-medium">Card</p>
                </button>
                
                <button
                  onClick={() => setPaymentMethod('phone')}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    paymentMethod === 'phone'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Smartphone className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm font-medium">Mobile</p>
                </button>
                
                <button
                  onClick={() => setPaymentMethod('wallet')}
                  className={`p-4 rounded-2xl border-2 transition-all ${
                    paymentMethod === 'wallet'
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Wallet className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                  <p className="text-sm font-medium">Wallet</p>
                </button>
              </div>

              {/* Card Form */}
              {paymentMethod === 'card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({...cardDetails, number: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        placeholder="123"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({...cardDetails, name: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Wallet Balance */}
              {paymentMethod === 'wallet' && (
                <div className="bg-gray-50 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-gray-600">Current Balance</span>
                    <span className="text-2xl font-bold text-emerald-600">
                      ${user?.balance !== undefined ? Number(user.balance).toFixed(2) : '0.00'}
                    </span>
                  </div>
                  {(user?.balance || 0) < totalPrice && (
                    <p className="text-red-600 text-sm">
                      Insufficient balance. Please add funds or choose another payment method.
                    </p>
                  )}
                </div>
              )}

              {/* Mobile Payment */}
              {paymentMethod === 'phone' && (
                <div className="bg-gray-50 rounded-2xl p-6 text-center">
                  <Smartphone className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">
                    You'll receive an SMS with payment instructions
                  </p>
                </div>
              )}
            </div>

            {/* Billing Information */}
            <div className="bg-white rounded-3xl p-6 shadow-lg">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Billing Information</h2>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.name || ''}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    defaultValue={user?.email || ''}
                    className="w-full px-4 py-3 bg-gray-50 rounded-2xl border-0 focus:ring-2 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-3xl p-6 shadow-lg sticky top-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>

              {timeLeft !== null && (
                <div className={`mb-6 p-4 rounded-2xl flex items-center justify-between transition-all ${
                  timeLeft > 60 
                    ? 'bg-amber-50 text-amber-800 border border-amber-100' 
                    : 'bg-rose-50 text-rose-800 border border-rose-100 animate-pulse font-bold'
                }`}>
                  <span className="text-sm font-medium">Tickets reserved for:</span>
                  <span className="font-mono text-lg">
                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                  </span>
                </div>
              )}
              
              {/* Event Details */}
              <div className="flex space-x-4 mb-6">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-16 h-16 rounded-2xl object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{event.title}</h3>
                  <div className="space-y-1 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{event.venue}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ticket Details */}
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tickets ({ticketQuantity}x)</span>
                    <span className="font-medium">${ticketSubtotal.toFixed(2)}</span>
                  </div>
                  {selectedExtras.map((selected) => {
                    const extra = eventDetails?.extras?.find((item) => item.name === selected.name);
                    if (!extra) return null;
                    return (
                      <div key={selected.name} className="flex justify-between">
                        <span className="text-gray-600">{selected.name} ({selected.quantity}x)</span>
                        <span className="font-medium">${(Number(extra.price) * selected.quantity).toFixed(2)}</span>
                      </div>
                    );
                  })}
                  {selectedSeats.length > 0 && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Selected Seats:</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedSeats.map((seat) => (
                          <span
                            key={seat}
                            className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs"
                          >
                            {seat}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-emerald-600">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium border border-red-100">
                  {error}
                </div>
              )}

              {/* Payment Button */}
              <button
                onClick={handlePayment}
                disabled={isProcessing || !reservationId || (timeLeft !== null && timeLeft <= 0) || (paymentMethod === 'wallet' && (user?.balance || 0) < totalPrice)}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 rounded-2xl font-semibold text-lg hover:from-emerald-600 hover:to-teal-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? 'Processing Transaction...' : (timeLeft !== null && timeLeft <= 0) ? 'Reservation Expired' : `Confirm Purchase ($${totalPrice.toFixed(2)})`}
              </button>

              <p className="text-xs text-gray-500 text-center mt-4">
                By completing your purchase, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;