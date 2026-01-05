'use client';

import { useState } from 'react';
import { Appointment } from '@/lib/storage';
import AppointmentForm from '@/components/AppointmentForm';
import AppointmentCard from '@/components/AppointmentCard';
import Calendar from '@/components/Calendar';
import { useAppointments } from '@/hooks/useAppointments';
import { useToast } from '@/hooks/useToast';

export default function Home() {
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  
  // Fetch all appointments for calendar display
  const { appointments: allAppointments, refetch: refetchAll } = useAppointments();
  
  // Fetch filtered appointments for list display
  const { appointments, loading, error, refetch } = useAppointments(selectedDate || undefined);
  const toast = useToast();

  // Refetch both calendar and list when appointments change
  const handleRefetch = async () => {
    await Promise.all([refetch(), refetchAll()]);
  };

  // Handle form submission
  const handleSubmit = async (data: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>) => {
    const loadingToast = toast.showLoading(
      editingAppointment ? 'Updating appointment...' : 'Creating appointment...'
    );

    try {
      let response: Response;
      
      if (editingAppointment) {
        response = await fetch(`/api/appointments/${editingAppointment.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      } else {
        response = await fetch('/api/appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
      }

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();

      if (!response.ok) {
        // Handle validation errors with details
        if (responseData.details && Array.isArray(responseData.details)) {
          const detailsMessage = responseData.details
            .map((d: any) => `${d.path}: ${d.message}`)
            .join(', ');
          throw new Error(responseData.error + ': ' + detailsMessage);
        }
        throw new Error(responseData.error || 'Failed to save appointment');
      }

      toast.dismiss(loadingToast);
      toast.showSuccess(
        editingAppointment 
          ? 'Appointment updated successfully!' 
          : 'Appointment created successfully!'
      );

      setShowForm(false);
      setEditingAppointment(null);
      handleRefetch();
    } catch (error: any) {
      toast.dismiss(loadingToast);
      const errorMessage = error.message || 'An error occurred';
      toast.showError(errorMessage);
      throw error;
    }
  };

  // Handle edit
  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setShowForm(true);
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this appointment?')) {
      return;
    }

    const loadingToast = toast.showLoading('Deleting appointment...');

    try {
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'DELETE',
      });

      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json();

      if (response.ok) {
        toast.dismiss(loadingToast);
        toast.showSuccess('Appointment deleted successfully!');
        handleRefetch();
      } else {
        throw new Error(responseData.error || 'Failed to delete appointment');
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);
      toast.showError(error.message || 'Failed to delete appointment');
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Appointment Scheduling System
          </h1>
          <p className="text-gray-600">
            Manage your appointments efficiently
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Calendar View */}
        <div className="mb-8">
          <Calendar
            appointments={allAppointments}
            selectedDate={selectedDate || null}
            onDateSelect={(date) => setSelectedDate(date || '')}
          />
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <label htmlFor="dateFilter" className="block text-sm font-medium mb-1">
                Filter by Date
              </label>
              <input
                type="date"
                id="dateFilter"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate('')}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                >
                  Clear Filter
                </button>
              )}
              <button
                onClick={() => {
                  setEditingAppointment(null);
                  setShowForm(true);
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                + New Appointment
              </button>
            </div>
          </div>
        </div>

        {/* Appointment Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  {editingAppointment ? 'Edit Appointment' : 'New Appointment'}
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingAppointment(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Close form"
                >
                  ✕
                </button>
              </div>
              <AppointmentForm
                appointment={editingAppointment || undefined}
                defaultDate={!editingAppointment ? selectedDate || undefined : undefined}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingAppointment(null);
                }}
              />
            </div>
          </div>
        )}

        {/* Appointments List */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading appointments...</p>
          </div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">
              {selectedDate
                ? 'No appointments found for the selected date.'
                : 'No appointments scheduled. Create your first appointment!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Statistics */}
        {!loading && appointments.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-bold mb-4">Statistics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Appointments</p>
                <p className="text-2xl font-bold">{appointments.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Scheduled</p>
                <p className="text-2xl font-bold text-blue-600">
                  {appointments.filter(a => a.status === 'scheduled').length}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {appointments.filter(a => a.status === 'completed').length}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

