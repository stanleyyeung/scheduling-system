import { promises as fs } from 'fs';
import path from 'path';

export interface Appointment {
  id: string;
  title: string;
  description: string;
  date: string; // ISO date string
  time: string; // HH:mm format
  duration: number; // in minutes
  clientName: string;
  clientEmail: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'appointments.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    // Directory already exists or other error
  }
}

// Read appointments from JSON file
export async function getAppointments(): Promise<Appointment[]> {
  await ensureDataDir();
  
  try {
    const fileContents = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    // File doesn't exist, return empty array
    return [];
  }
}

// Write appointments to JSON file
export async function saveAppointments(appointments: Appointment[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(DATA_FILE, JSON.stringify(appointments, null, 2), 'utf8');
}

// Get a single appointment by ID
export async function getAppointmentById(id: string): Promise<Appointment | null> {
  const appointments = await getAppointments();
  return appointments.find(apt => apt.id === id) || null;
}

// Create a new appointment
export async function createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Appointment> {
  const appointments = await getAppointments();
  
  const newAppointment: Appointment = {
    ...appointment,
    id: Date.now().toString() + Math.random().toString(36).substring(2, 11),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  
  appointments.push(newAppointment);
  await saveAppointments(appointments);
  
  return newAppointment;
}

// Update an existing appointment
export async function updateAppointment(id: string, updates: Partial<Omit<Appointment, 'id' | 'createdAt'>>): Promise<Appointment | null> {
  const appointments = await getAppointments();
  const index = appointments.findIndex(apt => apt.id === id);
  
  if (index === -1) {
    return null;
  }
  
  appointments[index] = {
    ...appointments[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  await saveAppointments(appointments);
  return appointments[index];
}

// Delete an appointment
export async function deleteAppointment(id: string): Promise<boolean> {
  const appointments = await getAppointments();
  const filtered = appointments.filter(apt => apt.id !== id);
  
  if (filtered.length === appointments.length) {
    return false; // Appointment not found
  }
  
  await saveAppointments(filtered);
  return true;
}

