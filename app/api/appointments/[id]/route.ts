import { NextRequest, NextResponse } from 'next/server';
import { getAppointmentById } from '@/lib/storage';
import {
  updateAppointmentWithValidation,
  deleteAppointmentWithValidation,
  AppointmentNotFoundError,
  AppointmentConflictError,
} from '@/lib/appointmentService';
import { appointmentUpdateSchema } from '@/lib/validations';
import { ZodError } from 'zod';

/**
 * GET /api/appointments/[id]
 * Fetches a single appointment by ID
 * 
 * @param request - Next.js request object
 * @param params - Route parameters containing appointment ID
 * @returns JSON response with appointment or 404 error
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const appointment = await getAppointmentById(params.id);
    
    if (!appointment) {
      return NextResponse.json(
        { error: 'Appointment not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(appointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointment' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/appointments/[id]
 * Updates an appointment with validation and conflict checking
 * 
 * @param request - Next.js request object with update data in body
 * @param params - Route parameters containing appointment ID
 * @returns JSON response with updated appointment or error
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const validatedData = appointmentUpdateSchema.parse(body);
    
    // Update appointment with conflict checking
    const appointment = await updateAppointmentWithValidation(params.id, validatedData);
    
    return NextResponse.json(appointment);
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
    
    // Handle not found errors
    if (error instanceof AppointmentNotFoundError) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }
    
    // Handle conflict errors
    if (error instanceof AppointmentConflictError) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }
    
    console.error('Error updating appointment:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update appointment' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/appointments/[id]
 * Deletes an appointment by ID
 * 
 * @param request - Next.js request object
 * @param params - Route parameters containing appointment ID
 * @returns JSON response with success message or error
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteAppointmentWithValidation(params.id);
    
    return NextResponse.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    // Handle not found errors
    if (error instanceof AppointmentNotFoundError) {
      return NextResponse.json(
        { error: error.message },
        { status: 404 }
      );
    }
    
    console.error('Error deleting appointment:', error);
    return NextResponse.json(
      { error: 'Failed to delete appointment' },
      { status: 500 }
    );
  }
}

