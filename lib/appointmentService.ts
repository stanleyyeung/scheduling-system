import { Appointment } from './storage';
import { getAppointments, createAppointment, updateAppointment, deleteAppointment } from './storage';
import { appointmentSchema, AppointmentInput } from './validations';

/**
 * Service layer for appointment business logic
 * Separates business rules from data access layer
 */

export class AppointmentConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AppointmentConflictError';
  }
}

export class AppointmentNotFoundError extends Error {
  constructor(message: string = 'Appointment not found') {
    super(message);
    this.name = 'AppointmentNotFoundError';
  }
}

/**
 * Checks if two time slots overlap
 * @param date1 - First appointment date
 * @param time1 - First appointment time
 * @param duration1 - First appointment duration in minutes
 * @param date2 - Second appointment date
 * @param time2 - Second appointment time
 * @param duration2 - Second appointment duration in minutes
 * @returns true if appointments overlap
 */
function hasTimeConflict(
  date1: string,
  time1: string,
  duration1: number,
  date2: string,
  time2: string,
  duration2: number
): boolean {
  if (date1 !== date2) return false;
  
  const start1 = new Date(`${date1}T${time1}`);
  const end1 = new Date(start1.getTime() + duration1 * 60000);
  const start2 = new Date(`${date2}T${time2}`);
  const end2 = new Date(start2.getTime() + duration2 * 60000);
  
  return start1 < end2 && start2 < end1;
}

/**
 * Validates and creates a new appointment with conflict checking
 * @param input - Appointment input data
 * @returns Created appointment
 * @throws AppointmentConflictError if time slot conflicts
 */
export async function createAppointmentWithValidation(
  input: AppointmentInput
): Promise<Appointment> {
  // Validate input
  const validatedData = appointmentSchema.parse(input);
  
  // Check for conflicts with existing appointments
  const existingAppointments = await getAppointments();
  const conflictingAppointment = existingAppointments.find(apt => {
    if (apt.status === 'cancelled') return false;
    return hasTimeConflict(
      apt.date,
      apt.time,
      apt.duration,
      validatedData.date,
      validatedData.time,
      validatedData.duration
    );
  });
  
  if (conflictingAppointment) {
    throw new AppointmentConflictError(
      `Time slot conflicts with existing appointment: ${conflictingAppointment.title}`
    );
  }
  
  return createAppointment(validatedData);
}

/**
 * Validates and updates an appointment with conflict checking
 * @param id - Appointment ID
 * @param updates - Partial appointment data to update
 * @returns Updated appointment
 * @throws AppointmentNotFoundError if appointment doesn't exist
 * @throws AppointmentConflictError if updated time slot conflicts
 */
export async function updateAppointmentWithValidation(
  id: string,
  updates: Partial<AppointmentInput>
): Promise<Appointment> {
  // Get existing appointment
  const existingAppointments = await getAppointments();
  const existingAppointment = existingAppointments.find(apt => apt.id === id);
  
  if (!existingAppointment) {
    throw new AppointmentNotFoundError();
  }
  
  // Merge updates with existing data
  const mergedData = {
    date: updates.date ?? existingAppointment.date,
    time: updates.time ?? existingAppointment.time,
    duration: updates.duration ?? existingAppointment.duration,
    ...updates,
  };
  
  // Validate merged data
  const validatedData = appointmentSchema.parse(mergedData);
  
  // Check for conflicts (excluding current appointment)
  const conflictingAppointment = existingAppointments.find(apt => {
    if (apt.id === id || apt.status === 'cancelled') return false;
    return hasTimeConflict(
      apt.date,
      apt.time,
      apt.duration,
      validatedData.date,
      validatedData.time,
      validatedData.duration
    );
  });
  
  if (conflictingAppointment) {
    throw new AppointmentConflictError(
      `Time slot conflicts with existing appointment: ${conflictingAppointment.title}`
    );
  }
  
  const updated = await updateAppointment(id, validatedData);
  if (!updated) {
    throw new AppointmentNotFoundError();
  }
  
  return updated;
}

/**
 * Deletes an appointment
 * @param id - Appointment ID
 * @throws AppointmentNotFoundError if appointment doesn't exist
 */
export async function deleteAppointmentWithValidation(id: string): Promise<void> {
  const success = await deleteAppointment(id);
  if (!success) {
    throw new AppointmentNotFoundError();
  }
}

