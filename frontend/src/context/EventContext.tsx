import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback, useMemo, useRef } from 'react';
import api from '../services/api';

export interface EventExtra {
  id?: string;
  name: string;
  price: number;
  description?: string;
  icon?: string;
}

export interface EventSeat {
  id: string;
  seat_label: string;
  is_reserved: boolean;
}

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
  has_assigned_seats?: boolean;
  capacity?: number;
  available_seats?: number;
  status: 'pending' | 'approved' | 'rejected';
  organizer_id?: number;
  organizer_name?: string;
  organizer_avatar?: string;
  extras?: EventExtra[];
  seats?: EventSeat[];
  latitude?: number;
  longitude?: number;
}

interface EventContextType {
  events: Event[];
  selectedEvent: Event | null;
  setSelectedEvent: (event: Event | null) => void;
  fetchEvents: (status?: string) => Promise<void>;
  fetchFilteredEvents: (params: FilterParams, append?: boolean) => Promise<void>;
  pagedEvents: Event[];
  nextCursor: string | null;
  hasMore: boolean;
  /** True only while a page-1 / filter-reset fetch is in flight. */
  isFilterLoading: boolean;
  /** True only while an append (load-more) fetch is in flight. */
  isFetchingMore: boolean;
  addEvent: (event: Omit<Event, 'id' | 'status'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  updateEventStatus: (id: string, status: string) => Promise<void>;
  fetchEventById: (id: string) => Promise<Event | null>;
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

export interface FilterParams {
  search?: string;
  category?: string;
  price_min?: number;
  price_max?: number;
  date_filter?: string;
  sort_by?: string;
  cursor?: string;
  limit?: number;
}

type AxiosErrorLike = {
  response?: {
    data?: {
      error?: unknown;
    };
  };
  message?: string;
};

const getErrorMessage = (err: unknown): string => {
  const errorObj = err as AxiosErrorLike;
  const apiError = errorObj.response?.data?.error;
  if (typeof apiError === 'string' && apiError.trim()) return apiError;
  if (apiError && typeof apiError === 'object' && 'message' in apiError) {
    const message = (apiError as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
  }
  return errorObj.message || 'An error occurred';
};

export const EventProvider: React.FC<EventProviderProps> = ({ children }) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [pagedEvents, setPagedEvents] = useState<Event[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [isFilterLoading, setIsFilterLoading] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  // Abort controller so that stale page-1 requests are cancelled when new
  // filter params arrive before the previous request settles.
  const filterAbortRef = useRef<AbortController | null>(null);

  const fetchEvents = useCallback(async (status?: string) => {
    try {
      setLoading(true);
      const response = await api.get('/events', { params: { status } });
      setEvents(response.data);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFilteredEvents = useCallback(async (params: FilterParams, append = false) => {
    if (!append) {
      // Cancel any in-flight page-1 request before starting a new one.
      if (filterAbortRef.current) {
        filterAbortRef.current.abort();
      }
      const controller = new AbortController();
      filterAbortRef.current = controller;

      try {
        setIsFilterLoading(true);
        // Reset pagination state immediately so the sentinel is hidden
        // while the new result set is loading.
        setHasMore(false);
        setNextCursor(null);
        const response = await api.get('/events', {
          params: { limit: 9, ...params },
          signal: controller.signal,
        });
        const { events: newEvents, nextCursor: nc, hasMore: hm } = response.data;
        setPagedEvents(newEvents);
        setNextCursor(nc);
        setHasMore(hm);
        setError(null);
      } catch (err) {
        const errorObj = err as AxiosErrorLike & { name?: string; code?: string };
        // Ignore abort errors — they are intentional cancellations.
        if (errorObj.name !== 'CanceledError' && errorObj.code !== 'ERR_CANCELED') {
          setError(getErrorMessage(err));
        }
      } finally {
        setIsFilterLoading(false);
      }
    } else {
      // Append fetch (load more page).
      try {
        setIsFetchingMore(true);
        const response = await api.get('/events', { params: { limit: 9, ...params } });
        const { events: newEvents, nextCursor: nc, hasMore: hm } = response.data;
        setPagedEvents(prev => [...prev, ...newEvents]);
        setNextCursor(nc);
        setHasMore(hm);
        setError(null);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setIsFetchingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const addEvent = useCallback(async (event: Omit<Event, 'id' | 'status'>) => {
    try {
      await api.post('/events', event);
      await fetchEvents();
    } catch (err) {
      const msg = getErrorMessage(err) || 'Failed to add event';
      setError(msg);
      throw new Error(msg);
    }
  }, [fetchEvents]);

  const updateEvent = useCallback(async (id: string, updatedFields: Partial<Event>) => {
    try {
      await api.put(`/events/${id}`, updatedFields);
      await fetchEvents();
    } catch (err) {
      const msg = getErrorMessage(err) || 'Failed to update event';
      setError(msg);
      throw new Error(msg);
    }
  }, [fetchEvents]);

  const deleteEvent = useCallback(async (id: string) => {
    try {
      await api.delete(`/events/${id}`);
      setEvents(prev => prev.filter(e => e.id.toString() !== id.toString()));
    } catch (err) {
      const msg = getErrorMessage(err) || 'Failed to delete event';
      setError(msg);
      throw new Error(msg);
    }
  }, []);

  const updateEventStatus = useCallback(async (id: string, status: string) => {
    try {
      await api.patch(`/events/${id}/status`, { status });
      await fetchEvents();
    } catch (err) {
      const msg = getErrorMessage(err) || 'Failed to update status';
      setError(msg);
      throw new Error(msg);
    }
  }, [fetchEvents]);

  const fetchEventById = useCallback(async (id: string) => {
    try {
      setLoading(true);
      const response = await api.get(`/events/${id}`);
      setError(null);
      return response.data;
    } catch (err) {
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo(() => ({
    events,
    selectedEvent,
    setSelectedEvent,
    fetchEvents,
    fetchFilteredEvents,
    pagedEvents,
    nextCursor,
    hasMore,
    isFilterLoading,
    isFetchingMore,
    addEvent,
    updateEvent,
    deleteEvent,
    updateEventStatus,
    fetchEventById,
    loading,
    error,
  }), [
    events,
    selectedEvent,
    fetchEvents,
    fetchFilteredEvents,
    pagedEvents,
    nextCursor,
    hasMore,
    isFilterLoading,
    isFetchingMore,
    addEvent,
    updateEvent,
    deleteEvent,
    updateEventStatus,
    fetchEventById,
    loading,
    error,
  ]);

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};