'use client';

import { Appointment } from '@/lib/storage';
import { format } from 'date-fns';

interface AppointmentCardProps {
  appointment: Appointment;
  onEdit: (appointment: Appointment) => void;
  onDelete: (id: string) => void;
}

export default function AppointmentCard({ appointment, onEdit, onDelete }: AppointmentCardProps) {
  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  const formatDateTime = (date: string, time: string) => {
    try {
      const dateObj = new Date(`${date}T${time}`);
      return format(dateObj, 'MMM dd, yyyy h:mm a');
    } catch {
      return `${date} ${time}`;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-semibold text-gray-900">{appointment.title}</h3>
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[appointment.status]}`}>
          {appointment.status}
        </span>
      </div>

      {appointment.description && (
        <p className="text-gray-600 text-sm mb-3">{appointment.description}</p>
      )}

      <div className="space-y-1 text-sm text-gray-600 mb-3">
        <p>
          <span className="font-medium">Date & Time:</span>{' '}
          {formatDateTime(appointment.date, appointment.time)}
        </p>
        <p>
          <span className="font-medium">Duration:</span> {appointment.duration} minutes
        </p>
        <p>
          <span className="font-medium">Client:</span> {appointment.clientName}
        </p>
        <p>
          <span className="font-medium">Email:</span> {appointment.clientEmail}
        </p>
      </div>

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => onEdit(appointment)}
          className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(appointment.id)}
          className="flex-1 px-3 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
          aria-label={`Delete appointment ${appointment.title}`}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

