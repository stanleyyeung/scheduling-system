# Appointment Scheduling System

A modern web-based appointment scheduling system built with Next.js, TypeScript, and JSON file storage.

## Features

- ✅ Create, read, update, and delete appointments
- 📅 Date filtering and calendar view
- ⏰ Time conflict detection
- 📊 Appointment statistics dashboard
- 🎨 Modern, responsive UI with Tailwind CSS
- 💾 JSON file-based storage (no database setup required)
- ✅ **Input validation** with Zod schemas
- 🔔 **Toast notifications** for user feedback
- 🎣 **Custom React hooks** for reusable logic
- 🏗️ **Service layer** architecture
- 📝 **Comprehensive JSDoc** documentation
- 🛡️ **Type-safe** API endpoints

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Date Handling**: date-fns
- **Validation**: Zod
- **Notifications**: react-hot-toast
- **Storage**: JSON file storage

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/
│   ├── api/
│   │   └── appointments/     # API routes with Zod validation
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout with Toaster
│   └── page.tsx              # Main page component
├── components/
│   ├── AppointmentCard.tsx   # Appointment card component
│   ├── AppointmentForm.tsx   # Appointment form component
│   └── Toaster.tsx           # Toast notification provider
├── hooks/
│   ├── useAppointments.ts    # Custom hook for appointment management
│   └── useToast.ts           # Custom hook for toast notifications
├── lib/
│   ├── storage.ts            # JSON file storage utilities
│   ├── validations.ts        # Zod validation schemas
│   └── appointmentService.ts # Business logic service layer
└── data/
    └── appointments.json     # JSON data file (auto-created)
```

## Architecture Highlights

### 🎯 **Separation of Concerns**
- **API Routes**: Handle HTTP requests/responses
- **Service Layer**: Business logic and validation
- **Storage Layer**: Data persistence
- **Hooks**: Reusable React logic
- **Components**: UI presentation

### 🛡️ **Type Safety**
- Zod schemas for runtime validation
- TypeScript for compile-time type checking
- Type inference from schemas

### 🎨 **Code Quality**
- JSDoc comments for documentation
- Custom error classes for better error handling
- Consistent error responses
- Reusable custom hooks

## API Endpoints

- `GET /api/appointments` - Get all appointments (optional `?date=YYYY-MM-DD` query param)
- `POST /api/appointments` - Create a new appointment
- `GET /api/appointments/[id]` - Get a single appointment
- `PUT /api/appointments/[id]` - Update an appointment
- `DELETE /api/appointments/[id]` - Delete an appointment

## Features in Detail

### Appointment Management
- Create appointments with title, description, date, time, duration, and client information
- Edit existing appointments
- Delete appointments with confirmation
- Update appointment status (scheduled, completed, cancelled)

### Time Conflict Detection
The system automatically detects and prevents scheduling conflicts when creating or updating appointments.

### Date Filtering
Filter appointments by date to view only appointments for a specific day.

### Statistics Dashboard
View total appointments, scheduled appointments, and completed appointments at a glance.

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Notes

- The `data/appointments.json` file is automatically created when you first create an appointment
- Data persists between server restarts
- The `.gitignore` file excludes the data directory to prevent committing test data

