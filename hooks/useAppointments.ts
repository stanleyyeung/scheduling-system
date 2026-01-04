import { useState, useEffect, useCallback } from 'react';
import { Appointment } from '@/lib/storage';

/**
 * Custom hook for managing appointments
 * Encapsulates appointment fetching, filtering, and state management
 * 
 * @example
 * const { appointments, loading, error, refetch } = useAppointments();
 */
export function useAppointments(dateFilter?: string) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const url = dateFilter 
        ? `/api/appointments?date=${dateFilter}`
        : '/api/appointments';
      
      const response = await fetch(url);
      
      // Check if response is JSON
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error(`Server returned non-JSON response: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `Failed to fetch appointments: ${response.statusText}`);
      }
      
      setAppointments(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch appointments';
      setError(errorMessage);
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  }, [dateFilter]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  return {
    appointments,
    loading,
    error,
    refetch: fetchAppointments,
  };
}

