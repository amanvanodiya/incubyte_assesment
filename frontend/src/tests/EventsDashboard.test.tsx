import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as bookingsApi from '../api/bookingsApi';
import * as eventsApi from '../api/eventsApi';
import { AuthProvider } from '../context/AuthContext';
import { WishlistProvider } from '../context/WishlistContext';
import EventsDashboardPage from '../pages/EventsDashboardPage';
import type { EventItem } from '../types';

vi.mock('../api/eventsApi');
vi.mock('../api/bookingsApi');

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const sampleEvents: EventItem[] = [
  {
    id: 1,
    event_code: 'CON-01',
    name: 'Indie Rock Live',
    venue: 'City Arena',
    category: 'concert',
    date_time: futureIso(5),
    ticket_price: '50.00',
    seats_available: 12,
    created_at: futureIso(-1),
    updated_at: futureIso(-1),
  },
  {
    id: 2,
    event_code: 'SOLDOUT-02',
    name: 'Sold Out Symphony',
    venue: 'Grand Hall',
    category: 'concert',
    date_time: futureIso(8),
    ticket_price: '75.00',
    seats_available: 0,
    created_at: futureIso(-1),
    updated_at: futureIso(-1),
  },
  {
    id: 3,
    event_code: 'STARTED-03',
    name: 'Already Started Meetup',
    venue: 'Tech Hub',
    category: 'conference',
    date_time: futureIso(-1),
    ticket_price: '20.00',
    seats_available: 30,
    created_at: futureIso(-2),
    updated_at: futureIso(-2),
  },
];

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AuthProvider>
        <WishlistProvider>
          <EventsDashboardPage />
        </WishlistProvider>
      </AuthProvider>
    </MemoryRouter>
  );
}

describe('EventsDashboardPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
    localStorage.setItem('eventhub_access_token', 'test-token');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 1, name: 'Alice', email: 'a@example.com', role: 'user', created_at: '' })
    );
  });

  it('renders hero headline, events, and disables Book button for sold out or started events', async () => {
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValue(sampleEvents);

    renderDashboard();

    expect(
      screen.getByRole('heading', { name: /good times start with great plans/i })
    ).toBeInTheDocument();
    expect(await screen.findByText('Sold Out Symphony')).toBeInTheDocument();
    expect(screen.getByText('Already Started Meetup')).toBeInTheDocument();

    const availableCard = screen.getByTestId('event-card-1');
    const soldOutCard = screen.getByTestId('event-card-2');
    const startedCard = screen.getByTestId('event-card-3');

    expect(within(availableCard).getByRole('button', { name: /book/i })).toBeEnabled();
    expect(within(soldOutCard).getByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(within(startedCard).getByRole('button', { name: /started/i })).toBeDisabled();
    expect(within(availableCard).getByRole('link', { name: /view event/i })).toHaveAttribute(
      'href',
      '/events/1'
    );
  });

  it('allows saving an event to wishlist and booking tickets through modal', async () => {
    const user = userEvent.setup();
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValue([sampleEvents[0]]);
    vi.mocked(bookingsApi.bookTickets).mockResolvedValue({
      id: 99,
      user_id: 1,
      event_id: 1,
      tickets: 2,
      total_price: '100.00',
      booked_at: new Date().toISOString(),
      status: 'confirmed',
    });

    renderDashboard();

    const card = await screen.findByTestId('event-card-1');
    const saveButton = within(card).getByRole('button', { name: /save event/i });
    await user.click(saveButton);
    expect(saveButton).toHaveAttribute('aria-pressed', 'true');

    await user.click(within(card).getByRole('button', { name: /book/i }));

    const qtyInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(bookingsApi.bookTickets).toHaveBeenCalledWith(1, 2);
    });
    expect(within(card).getByText(/10 seats left/i)).toBeInTheDocument();
  });

  it('searches events via filters and Explore Categories cards, and switches grid/list view', async () => {
    const user = userEvent.setup();
    vi.mocked(eventsApi.fetchUpcomingEvents).mockResolvedValue(sampleEvents);
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([sampleEvents[0]]);

    renderDashboard();

    await screen.findByText('Sold Out Symphony');

    await user.type(screen.getByPlaceholderText(/search event name/i), 'Rock');
    await user.selectOptions(screen.getByLabelText(/category/i), 'concert');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(eventsApi.searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Rock', category: 'concert' })
      );
    });
    expect(screen.getByTestId('active-filter-chip-name')).toHaveTextContent('Rock');

    await user.click(screen.getByRole('button', { name: /list view/i }));
    expect(screen.getByTestId('events-collection')).toHaveAttribute('data-view', 'list');

    await user.click(screen.getByRole('button', { name: /tech & startups/i }));
    await waitFor(() => {
      expect(eventsApi.searchEvents).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'conference' })
      );
    });
  });
});
