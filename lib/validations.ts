import { z } from 'zod';

/**
 * Validation schema for creating/updating appointments
 * Ensures data integrity and type safety at the API boundary
 */
export const appointmentSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(100, 'Title must be less than 100 characters'),
  
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional()
    .default(''),
  
  date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine((date) => {
      const selectedDate = new Date(date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selectedDate >= today;
    }, 'Date cannot be in the past'),
  
  time: z.string()
    .regex(/^\d{2}:\d{2}$/, 'Time must be in HH:mm format')
    .refine((time) => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60;
    }, 'Invalid time format'),
  
  duration: z.number()
    .int('Duration must be an integer')
    .min(15, 'Duration must be at least 15 minutes')
    .max(480, 'Duration cannot exceed 8 hours'),
  
  clientName: z.string()
    .min(1, 'Client name is required')
    .max(100, 'Client name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Client name contains invalid characters'),
  
  clientEmail: z.string()
    .email('Invalid email format')
    .max(255, 'Email must be less than 255 characters'),
  
  status: z.enum(['scheduled', 'completed', 'cancelled'])
    .default('scheduled'),
});

/**
 * Type inferred from appointment schema for use in TypeScript
 */
export type AppointmentInput = z.infer<typeof appointmentSchema>;

/**
 * Partial schema for updating appointments (all fields optional except constraints)
 */
export const appointmentUpdateSchema = appointmentSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  'At least one field must be provided for update'
);

