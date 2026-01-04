import { NextRequest, NextResponse } from 'next/server';
import { getAppointments } from '@/lib/storage';
import { createAppointmentWithValidation, AppointmentConflictError } from '@/lib/appointmentService';
import { appointmentSchema } from '@/lib/validations';
import { ZodError } from 'zod';

/**
 * GET /api/appointments
 * Fetches all appointments, optionally filtered by date
 * 
 * @param request - Next.js request object
 * @returns JSON response with appointments array
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    
    let appointments = await getAppointments();
    
    // Filter by date if provided
    if (date) {
      // Validate date format
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return NextResponse.json(
          { error: 'Invalid date format. Use YYYY-MM-DD' },
          { status: 400 }
        );
      }
      appointments = appointments.filter(apt => apt.date === date);
    }
    
    // Sort by date and time
    appointments.sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.time.localeCompare(b.time);
    });
    
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/appointments
 * Creates a new appointment with validation and conflict checking
 * 
 * @param request - Next.js request object with appointment data in body
 * @returns JSON response with created appointment or error
 */
export async function POST(request: NextRequest) {
  try {
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }
    
    // Validate input using Zod schema
    const validatedData = appointmentSchema.parse(body);
    
    // Create appointment with conflict checking
    const appointment = await createAppointmentWithValidation(validatedData);
    
    return NextResponse.json(appointment, { status: 201 });
  } catch (error) {
    // Handle Zod validation errors
    if (error instanceof ZodError) {
      return NextResponse.json(
        { 
          error: 'Validation failed', 
          details: error.errors.map(err => ({
            path: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      );
    }
    
    // Handle conflict errors
    if (error instanceof AppointmentConflictError) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }
    
    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create appointment' },
      { status: 500 }
    );
  }
}

