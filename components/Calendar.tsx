'use client';

import { useState, useMemo } from 'react';
import { Appointment } from '@/lib/storage';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';

interface CalendarProps {
  appointments: Appointment[];
  selectedDate: string | null;
  onDateSelect: (date: string | null) => void;
}

/**
 * Calendar component that displays appointments in a monthly grid view
 * Shows appointment counts per day and allows date selection
 */
export default function Calendar({ appointments, selectedDate, onDateSelect }: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Get all days for the current month view (including padding days from previous/next month)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const daysInMonth = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Group appointments by date
  const appointmentsByDate = useMemo(() => {
    const grouped: Record<string, Appointment[]> = {};
    appointments.forEach(apt => {
      if (!grouped[apt.date]) {
        grouped[apt.date] = [];
      }
      grouped[apt.date].push(apt);
    });
    return grouped;
  }, [appointments]);

  // Get appointment count for a specific date
  const getAppointmentCount = (date: Date): number => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointmentsByDate[dateStr]?.length || 0;
  };

  // Get appointments for a specific date
  const getAppointmentsForDate = (date: Date): Appointment[] => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return appointmentsByDate[dateStr] || [];
  };

  // Check if date has appointments
  const hasAppointments = (date: Date): boolean => {
    return getAppointmentCount(date) > 0;
  };

  // Handle date click
  const handleDateClick = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    if (selectedDate === dateStr) {
      // Deselect if clicking the same date
      onDateSelect(null);
    } else {
      onDateSelect(dateStr);
    }
  };

  // Navigate months
  const goToPreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
    onDateSelect(null);
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={goToPreviousMonth}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          aria-label="Previous month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-gray-900">
            {format(currentMonth, 'MMMM yyyy')}
          </h2>
          <button
            onClick={goToToday}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Today
          </button>
        </div>
        
        <button
          onClick={goToNextMonth}
          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
          aria-label="Next month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Week Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-semibold text-gray-600 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {daysInMonth.map((day, dayIdx) => {
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isCurrentDay = isToday(day);
          const dayStr = format(day, 'yyyy-MM-dd');
          const isSelected = selectedDate === dayStr;
          const appointmentCount = getAppointmentCount(day);
          const hasAppts = hasAppointments(day);

          return (
            <button
              key={dayIdx}
              onClick={() => handleDateClick(day)}
              className={`
                relative p-2 h-20 border border-gray-200 rounded-md
                transition-all hover:bg-gray-50
                ${!isCurrentMonth ? 'text-gray-400 bg-gray-50' : 'text-gray-900'}
                ${isCurrentDay ? 'ring-2 ring-blue-500 ring-offset-1' : ''}
                ${isSelected ? 'bg-blue-100 border-blue-500' : ''}
                ${hasAppts && isCurrentMonth ? 'bg-green-50 border-green-300' : ''}
              `}
            >
              <div className="flex flex-col h-full">
                <span
                  className={`
                    text-sm font-medium mb-1
                    ${isCurrentDay ? 'text-blue-600 font-bold' : ''}
                    ${isSelected ? 'text-blue-700' : ''}
                  `}
                >
                  {format(day, 'd')}
                </span>
                
                {hasAppts && isCurrentMonth && (
                  <div className="flex-1 flex items-center justify-center">
                    <span className="text-xs font-semibold text-green-700 bg-green-200 px-1.5 py-0.5 rounded-full">
                      {appointmentCount}
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-6 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 border-2 border-blue-500 rounded"></div>
          <span>Today</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-100 border border-blue-500 rounded"></div>
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-50 border border-green-300 rounded"></div>
          <span>Has Appointments</span>
        </div>
      </div>

      {/* Selected Date Info */}
      {selectedDate && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-blue-900">
              Appointments for {format(new Date(selectedDate), 'MMMM d, yyyy')}
            </h3>
            <button
              onClick={() => onDateSelect(null)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              Clear
            </button>
          </div>
          <div className="space-y-2">
            {getAppointmentsForDate(new Date(selectedDate)).length === 0 ? (
              <p className="text-sm text-gray-600">No appointments scheduled</p>
            ) : (
              getAppointmentsForDate(new Date(selectedDate)).map((apt) => (
                <div
                  key={apt.id}
                  className="text-sm bg-white p-2 rounded border border-blue-200"
                >
                  <div className="font-medium text-gray-900">{apt.title}</div>
                  <div className="text-gray-600">
                    {apt.time} ({apt.duration} min) - {apt.clientName}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

