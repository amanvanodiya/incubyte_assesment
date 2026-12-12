import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookingsApi from '../api/bookingsApi';
import * as eventsApi from '../api/eventsApi';
import { AuthProvider } from '../context/AuthContext';
import { WishlistProvider } from '../context/WishlistContext';
import EventDetailsPage from '../pages/EventDetailsPage';
import type { EventItem } from '../types';

vi.mock('../api/eventsApi');
vi.mock('../api/bookingsApi');

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const eventsList: EventItem[] = [
  {
    id: 1,
    event_code: 'FEST-01',
    name: 'Neon Horizon Music Fest',
    venue: 'Skyline Amphitheatre',
    category: 'concert',
    date_time: futureIso(12),
    ticket_price: '80.00',
    seats_available: 25,
    created_at: futureIso(-1),
    updated_at: futureIso(-1),
  },
  {
    id: 2,
    event_code: 'FEST-02',
    name: 'Afterhours Synth Live',
    venue: 'Warehouse 9',
    category: 'concert',
    date_time: futureIso(18),
    ticket_price: '45.00',
    seats_available: 50,
    created_at: futureIso(-1),
    updated_at: futureIso(-1),
  },
];

describe('EventDetailsPage & Multi-Step Booking Confirmation', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
    localStorage.setItem('eventhub_access_token', 'tok');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 1, name: 'Alice', email: 'a@e.com', role: 'user', created_at: '' })
    );
  });

  it('renders event details, similar events, and displays digital pass after booking', async () => {
    const user = userEvent.setup();
    vi.mocked(eventsApi.searchEvents).mockResolvedValue(eventsList);
    vi.mocked(bookingsApi.bookTickets).mockResolvedValue({
      id: 42,
      user_id: 1,
      event_id: 1,
      tickets: 2,
      total_price: '160.00',
      booked_at: new Date().toISOString(),
      status: 'confirmed',
    });

    render(
      <MemoryRouter initialEntries={['/events/1']}>
        <AuthProvider>
          <WishlistProvider>
            <Routes>
              <Route path="/events/:id" element={<EventDetailsPage />} />
            </Routes>
          </WishlistProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('heading', { name: /neon horizon music fest/i })).toBeInTheDocument();
    expect(screen.getAllByText(/skyline amphitheatre/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/afterhours synth live/i)).toBeInTheDocument();

    const bookButtons = screen.getAllByRole('button', { name: /book tickets/i });
    await user.click(bookButtons[0]);

    expect(screen.getByTestId('booking-step-indicator')).toBeInTheDocument();

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingsApi.bookTickets).toHaveBeenCalledWith(1, 2);
    });
    expect(await screen.findByText(/booking confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/#EVT-42/i)).toBeInTheDocument();
  });
});
