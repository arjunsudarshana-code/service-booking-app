# Car Wash Service Booking App

A car wash service booking application built with React, Tailwind CSS, and Supabase.

## Tech Stack

- React + Vite
- Tailwind CSS (Liquid Glass UI)
- Supabase (`@supabase/supabase-js`)
- React Router

## Getting Started

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and add your Supabase credentials:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. In the Supabase SQL Editor, run `supabase/schema.sql` to create tables, policies, and seed packages.
4. Start the dev server: `npm run dev`

## Database Tables

### `packages`
- Service tiers (Basic, Standard, Premium) with pricing and features
- Read by `ServicesPage` and `BookingPage`

### `bookings`
- `customer_name`, `vehicle_type`, `package_id`, `appointment_date`, `appointment_time`, `status`
- Default status: `pending` (also supports `confirmed`, `completed`, `cancelled`)
- Created via the booking form; listed on My Bookings

## Features

- **Services**: Dynamic package pricing from Supabase
- **Book**: Validated booking form with loading and error states
- **My Bookings**: Fetches bookings from Supabase, filterable by customer name
- **Theme**: Light/dark mode with localStorage persistence

## Project Structure

```text
src/
  components/booking/BookingForm.jsx
  components/layout/AppLayout.jsx
  components/ui/LoadingState.jsx
  lib/supabaseClient.js
  pages/
  services/bookingService.js
  services/packageService.js
  utils/validation.js
supabase/schema.sql
```
