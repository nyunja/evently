import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { isAxiosError } from 'axios';
import api from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'admin';
  balance: number;
  notification_settings: {
    eventReminders: boolean;
    newEvents: boolean;
    priceDrops: boolean;
    bookingConfirmations: boolean;
  };
}

export interface Booking {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  description?: string;
  location?: string;
  image: string;
  seats: string[];
  totalPrice: number;
  bookingDate: string;
  qrCode?: string;
}

interface UserContextType {
  user: User | null;
  bookings: Booking[];
  favorites: string[];
  isLoading: boolean;
  setUser: (user: User | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  addBooking: (booking: Booking) => void;
  toggleFavorite: (eventId: string) => void;
  updateBalance: (amount: number) => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

interface UserProviderProps {
  children: ReactNode;
}

export const UserProvider: React.FC<UserProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (token) {
        try {
          const response = await api.get('/auth/me');
          setUser(response.data.user);
          
          // Fetch favorites
          const favsResponse = await api.get('/favorites');
          setFavorites(favsResponse.data.favorites);

          // Fetch bookings
          const bookingsResponse = await api.get('/bookings/my');
          setBookings(bookingsResponse.data);
        } catch (error) {
          console.error('Failed to restore session', error);
          // Only an invalid session is cleared. Other failures, such as a
          // database outage, keep the tokens so a later visit can recover.
          if (isAxiosError(error) && error.response?.status === 401) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
          }
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings/my');
      setBookings(response.data);
    } catch (error) {
      console.error('Failed to fetch bookings', error);
    }
  };

  const addBooking = () => {
    // Optionally we could just re-fetch everything to be safe
    fetchBookings();
    // Also re-fetch user for balance
    api.get('/auth/me').then(res => setUser(res.data.user));
  };

  const toggleFavorite = async (eventId: string) => {
    try {
      const response = await api.post('/favorites/toggle', { eventId });
      if (response.data.status === 'added') {
        setFavorites(prev => [...prev, eventId]);
      } else {
        setFavorites(prev => prev.filter(id => id !== eventId));
      }
    } catch (error) {
      console.error('Failed to toggle favorite', error);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { user, accessToken, refreshToken } = response.data;
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    
    setUser(user);

    // Fetch favorites
    const favsResponse = await api.get('/favorites');
    setFavorites(favsResponse.data.favorites);

    // Fetch bookings
    await fetchBookings();
  };

  const register = async (name: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { name, email, password });
    const { user, accessToken, refreshToken } = response.data;
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    
    setUser(user);
    setFavorites([]); // New users have no favorites
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        await api.post('/auth/logout', { refreshToken });
      } catch (err) {
        console.error('Logout failed on server', err);
      }
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setUser(null);
  };

  const updateBalance = async (amount: number) => {
    try {
      const response = await api.post('/users/topup', { amount });
      setUser(response.data);
    } catch (error) {
      console.error('Failed to update balance', error);
      throw error;
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const response = await api.patch('/users/profile', data);
      setUser(response.data);
    } catch (error) {
      console.error('Failed to update profile', error);
      throw error;
    }
  };

  const value = {
    user,
    bookings,
    favorites,
    isLoading,
    setUser,
    login,
    register,
    logout,
    addBooking,
    toggleFavorite,
    updateBalance,
    updateProfile,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};