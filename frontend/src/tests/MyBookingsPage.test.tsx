import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookingsApi from '../api/bookingsApi';
import * as eventsApi from '../api/eventsApi';
import { AuthProvider } from '../context/AuthContext';
import { WishlistProvider } from '../context/WishlistContext';
import MyBookingsPage from '../pages/MyBookingsPage';
import type { BookingItem } from '../types';

vi.mock('../api/bookingsApi');
vi.mock('../api/eventsApi');

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const sampleBookings: BookingItem[] = [
  {
    id: 10,
    user_id: 1,
    event_id: 1,
    tickets: 2,
    total_price: '120.00',
    booked_at: futureIso(-1),
    status: 'confirmed',
    event: {
      id: 1,
      event_code: 'FUT-1',
      name: 'Future Concert',
      venue: 'Main Arena',
      category: 'concert',
      date_time: futureIso(5),
      ticket_price: '60.00',
      seats_available: 10,
      created_at: futureIso(-2),
      updated_at: futureIso(-2),
    },
  },
  {
    id: 11,
    user_id: 1,
    event_id: 2,
    tickets: 1,
    total_price: '45.00',
    booked_at: futureIso(-2),
    status: 'cancelled',
    event: {
      id: 2,
      event_code: 'CANC-2',
      name: 'Cancelled Show',
      venue: 'Town Theatre',
      category: 'theatre',
      date_time: futureIso(10),
      ticket_price: '45.00',
      seats_available: 20,
      created_at: futureIso(-3),
      updated_at: futureIso(-3),
    },
  },
  {
    id: 12,
    user_id: 1,
    event_id: 3,
    tickets: 3,
    total_price: '90.00',
    booked_at: futureIso(-5),
    status: 'confirmed',
    event: {
      id: 3,
      event_code: 'PAST-3',
      name: 'Started Conference',
      venue: 'Expo Hall',
      category: 'conference',
      date_time: futureIso(-1),
      ticket_price: '30.00',
      seats_available: 5,
      created_at: futureIso(-6),
      updated_at: futureIso(-6),
    },
  },
];

describe('MyBookingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
    localStorage.setItem('eventhub_access_token', 'tok');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 1, name: 'Alice', email: 'a@e.com', role: 'user', created_at: '' })
    );
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValue([]);
  });

  it('shows Cancel button only for confirmed future bookings, renders tabs, and cancels on click', async () => {
    const user = userEvent.setup();
    vi.mocked(bookingsApi.fetchMyBookings).mockResolvedValue(sampleBookings);
    vi.mocked(bookingsApi.cancelBooking).mockResolvedValue({
      ...sampleBookings[0],
      status: 'cancelled',
    });

    render(
      <MemoryRouter>
        <AuthProvider>
          <WishlistProvider>
            <MyBookingsPage />
          </WishlistProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Future Concert')).toBeInTheDocument();
    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();
    expect(screen.getByText('Started Conference')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /saved events/i })).toBeInTheDocument();

    const futureRow = screen.getByTestId('booking-card-10');
    const cancelledRow = screen.getByTestId('booking-card-11');
    const pastRow = screen.getByTestId('booking-card-12');

    const cancelButton = within(futureRow).getByRole('button', { name: /cancel/i });
    expect(cancelButton).toBeEnabled();
    expect(within(cancelledRow).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    expect(within(pastRow).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();

    await user.click(cancelButton);

    await waitFor(() => {
      expect(bookingsApi.cancelBooking).toHaveBeenCalledWith(10);
    });
    expect(within(futureRow).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });
});
