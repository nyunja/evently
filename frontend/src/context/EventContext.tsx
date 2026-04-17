import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import api from '../services/api';

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  location: string;
  image: string;
  category: string;
  price: number;
  description: string;
  rating?: number;
  capacity?: number;
  availableSeats?: number;
  status: 'pending' | 'approved' | 'rejected';
  organizer_id?: number;
  organizer_name?: string;
  organizer_avatar?: string;
}

interface EventContextType {
  events: Event[];
  selectedEvent: Event | null;
  setSelectedEvent: (event: Event | null) => void;
  fetchEvents: (status?: string) => Promise<void>;
  addEvent: (event: Omit<Event, 'id' | 'status'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  updateEventStatus: (id: string, status: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export const useEvents = () => {
  const context = useContext(EventContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};

interface EventProviderProps {
  children: ReactNode;
}

export const EventProvider: React.FC<EventProviderProps> = ({ children }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const fetchEvents = async (status?: string) => {
    try {
      setLoading(true);
      const response = await api.get('/events', { params: { status } });
      setEvents(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const addEvent = async (event: Omit<Event, 'id' | 'status'>) => {
    try {
      await api.post('/events', event);
      await fetchEvents();
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to add event';
      setError(msg);
      throw new Error(msg);
    }
  };

  const updateEvent = async (id: string, updatedFields: Partial<Event>) => {
    try {
      await api.put(`/events/${id}`, updatedFields);
      await fetchEvents();
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to update event';
      setError(msg);
      throw new Error(msg);
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await api.delete(`/events/${id}`);
      setEvents(prev => prev.filter(e => e.id.toString() !== id.toString()));
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to delete event';
      setError(msg);
      throw new Error(msg);
    }
  };

  const updateEventStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/events/${id}/status`, { status });
      await fetchEvents();
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Failed to update status';
      setError(msg);
      throw new Error(msg);
    }
  };

  const value = {
    events,
    selectedEvent,
    setSelectedEvent,
    fetchEvents,
    addEvent,
    updateEvent,
    deleteEvent,
    updateEventStatus,
    loading,
    error,
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};