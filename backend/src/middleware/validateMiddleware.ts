import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

export const validateRequest = (schema: {
  body?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  params?: z.ZodTypeAny;
}) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.body) {
        req.body = await schema.body.parseAsync(req.body);
      }
      if (schema.query) {
        req.query = await schema.query.parseAsync(req.query);
      }
      if (schema.params) {
        req.params = await schema.params.parseAsync(req.params);
      }
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));
        const formattedErrors = details.map(d => `${d.field}: ${d.message}`).join(', ');
        return res.status(400).json({
          error: `Validation failed: ${formattedErrors}`,
          details
        });
      }
      return next(error);
    }
  };
};

// 1. Auth Schemas
export const registerSchema = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters')
  })
};

export const loginSchema = {
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
  })
};

export const refreshSchema = {
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required')
  })
};

export const logoutSchema = {
  body: z.object({
    refreshToken: z.string().optional()
  })
};

// 2. Event Schemas
export const getEventsSchema = {
  query: z.object({
    status: z.enum(['approved', 'pending', 'rejected']).optional(),
    limit: z.string().regex(/^\d+$/, 'Limit must be a valid integer').optional(),
    cursor: z.string().optional(),
    search: z.string().optional(),
    category: z.string().optional(),
    price_min: z.string().regex(/^\d+(\.\d+)?$/, 'Price min must be a valid number').optional(),
    price_max: z.string().regex(/^\d+(\.\d+)?$/, 'Price max must be a valid number').optional(),
    date_filter: z.enum(['today', 'tomorrow', 'this-week', 'this-month']).optional(),
    sort_by: z.enum(['date-asc', 'date-desc', 'price-asc', 'price-desc', 'rating-desc']).optional()
  })
};

export const getEventSchema = {
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a valid integer')
  })
};

export const getRecommendedEventsSchema = {
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a valid integer')
  }),
  query: z.object({
    limit: z.string().regex(/^\d+$/, 'Limit must be a valid integer').optional()
  })
};

export const addEventSchema = {
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().min(1, 'Description is required'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    time: z.string().min(1, 'Time is required'),
    venue: z.string().min(1, 'Venue is required'),
    location: z.string().min(1, 'Location is required'),
    image: z.string().min(1, 'Image path or URL is required'),
    category: z.string().min(1, 'Category is required'),
    price: z.number().nonnegative('Price must be non-negative'),
    capacity: z.number().int().positive('Capacity must be a positive integer').optional(),
    available_seats: z.number().int().nonnegative('Available seats must be non-negative').optional(),
    has_assigned_seats: z.boolean().optional(),
    extras: z.array(
      z.object({
        name: z.string().min(1, 'Extra name is required'),
        description: z.string().optional(),
        price: z.number().nonnegative('Extra price must be non-negative'),
        icon: z.string().optional()
      })
    ).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional()
  })
};

export const updateEventSchema = {
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a valid integer')
  }),
  body: z.object({
    title: z.string().min(1, 'Title is required').optional(),
    description: z.string().min(1, 'Description is required').optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format').optional(),
    time: z.string().min(1, 'Time is required').optional(),
    venue: z.string().min(1, 'Venue is required').optional(),
    location: z.string().min(1, 'Location is required').optional(),
    image: z.string().min(1, 'Image path or URL is required').optional(),
    category: z.string().min(1, 'Category is required').optional(),
    price: z.number().nonnegative('Price must be non-negative').optional(),
    capacity: z.number().int().positive('Capacity must be a positive integer').optional(),
    available_seats: z.number().int().nonnegative('Available seats must be non-negative').optional(),
    has_assigned_seats: z.boolean().optional(),
    extras: z.array(
      z.object({
        name: z.string().min(1, 'Extra name is required'),
        description: z.string().optional(),
        price: z.number().nonnegative('Extra price must be non-negative'),
        icon: z.string().optional()
      })
    ).optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional()
  })
};

export const deleteEventSchema = {
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a valid integer')
  })
};

export const updateStatusSchema = {
  params: z.object({
    id: z.string().regex(/^\d+$/, 'ID must be a valid integer')
  }),
  body: z.object({
    status: z.enum(['approved', 'rejected', 'pending'])
  })
};

// 3. User Schemas
export const updateProfileSchema = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    email: z.string().email('Invalid email address').optional(),
    avatar: z.string().optional(),
    notification_settings: z.object({
      eventReminders: z.boolean(),
      newEvents: z.boolean(),
      priceDrops: z.boolean(),
      bookingConfirmations: z.boolean()
    }).optional()
  })
};

export const topupBalanceSchema = {
  body: z.object({
    amount: z.number().positive('Amount must be positive')
  })
};

// 4. Booking Schemas
export const createReservationSchema = {
  body: z.object({
    eventId: z.number().int().positive('Event ID must be a positive integer'),
    quantity: z.number().int().positive('Quantity must be a positive integer'),
    selectedSeats: z.array(z.string()).optional()
  })
};

export const createBookingSchema = {
  body: z.object({
    reservationId: z.number().int().positive('Reservation ID must be a positive integer'),
    extras: z.array(
      z.object({
        name: z.string().min(1, 'Extra name is required'),
        quantity: z.number().int().positive('Extra quantity must be a positive integer').default(1)
      })
    ).optional(),
    // Total price is intentionally not accepted from the client. The server
    // derives it from the event price and the event's extra prices.
    idempotencyKey: z.string().min(1, 'Idempotency key is required')
  })
};

// 5. Favorite Schemas
export const toggleFavoriteSchema = {
  body: z.object({
    eventId: z.number().int().positive('Event ID must be a positive integer')
  })
};

// 6. Admin Schemas
export const verifyAndCheckInSchema = {
  body: z.object({
    qrCode: z.string().min(1, 'QR Code is required')
  })
};

// 7. Mpesa Schemas
export const initiateSTKPushSchema = {
  body: z.object({
    amount: z.number().positive('Amount must be a positive number'),
    phoneNumber: z.string().regex(/^(?:254|\+254|0)?(7|1)\d{8}$/, 'Invalid Kenyan phone number')
  })
};
