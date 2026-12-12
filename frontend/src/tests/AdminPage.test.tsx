import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as eventsApi from '../api/eventsApi';
import AdminPage from '../pages/AdminPage';
import type { EventItem } from '../types';

vi.mock('../api/eventsApi');

const futureIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

const baseEvent: EventItem = {
  id: 1,
  event_code: 'ADM-01',
  name: 'Admin Managed Gala',
  venue: 'Grand Ballroom',
  category: 'concert',
  date_time: futureIso(10),
  ticket_price: '100.00',
  seats_available: 40,
  created_at: futureIso(-1),
  updated_at: futureIso(-1),
};

const soldOutEvent: EventItem = {
  id: 3,
  event_code: 'SOLD-03',
  name: 'Sold Out Tech Forum',
  venue: 'Innovation Center',
  category: 'conference',
  date_time: futureIso(12),
  ticket_price: '120.00',
  seats_available: 0,
  created_at: futureIso(-1),
  updated_at: futureIso(-1),
};

describe('AdminPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('provides Admin search/filters, KPIs, create/edit/add-seats, and safe delete confirmation', async () => {
    const user = userEvent.setup();
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([baseEvent, soldOutEvent]);
    vi.mocked(eventsApi.createEvent).mockResolvedValue({
      ...baseEvent,
      id: 2,
      event_code: 'NEW-99',
      name: 'New Tech Expo',
    });
    vi.mocked(eventsApi.updateEvent).mockResolvedValue({
      ...baseEvent,
      name: 'Renamed Gala',
    });
    vi.mocked(eventsApi.addEventSeats).mockResolvedValue({
      ...baseEvent,
      name: 'Renamed Gala',
      seats_available: 90,
    });
    vi.mocked(eventsApi.deleteEvent).mockResolvedValue();

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Admin Managed Gala')).toBeInTheDocument();
    expect(screen.getByTestId('admin-kpi-total-events')).toHaveTextContent('2');

    // Filter events in Admin table by search query
    const adminSearch = screen.getByPlaceholderText(/filter by name, code, or venue/i);
    await user.type(adminSearch, 'Gala');
    expect(screen.queryByTestId('admin-event-row-3')).not.toBeInTheDocument();
    await user.clear(adminSearch);
    expect(screen.getByTestId('admin-event-row-3')).toBeInTheDocument();

    // Create event
    await user.click(screen.getByRole('button', { name: /add event/i }));
    await user.type(screen.getByLabelText(/event code/i), 'NEW-99');
    await user.type(screen.getByLabelText(/event name/i), 'New Tech Expo');
    await user.type(screen.getByLabelText(/venue/i), 'Expo Hall');
    await user.selectOptions(screen.getByLabelText(/^category$/i), 'conference');
    await user.type(screen.getByLabelText(/date & time/i), '2027-06-15T19:00');
    await user.clear(screen.getByLabelText(/ticket price/i));
    await user.type(screen.getByLabelText(/ticket price/i), '75');
    await user.clear(screen.getByLabelText(/seats available/i));
    await user.type(screen.getByLabelText(/seats available/i), '120');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() => {
      expect(eventsApi.createEvent).toHaveBeenCalledWith(
        expect.objectContaining({ event_code: 'NEW-99', name: 'New Tech Expo' })
      );
    });
    expect(await screen.findByText('New Tech Expo')).toBeInTheDocument();

    // Update event
    const row1 = screen.getByTestId('admin-event-row-1');
    await user.click(within(row1).getByRole('button', { name: /edit/i }));
    const nameInput = screen.getByLabelText(/event name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Renamed Gala');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(eventsApi.updateEvent).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ name: 'Renamed Gala' })
      );
    });

    // Add seats
    const updatedRow1 = screen.getByTestId('admin-event-row-1');
    const seatsInput = within(updatedRow1).getByLabelText(/add seats/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '50');
    await user.click(within(updatedRow1).getByRole('button', { name: /\+ add/i }));

    await waitFor(() => {
      expect(eventsApi.addEventSeats).toHaveBeenCalledWith(1, 50);
    });
    expect(within(updatedRow1).getByText('90')).toBeInTheDocument();

    // Safe delete confirmation modal
    await user.click(within(updatedRow1).getByRole('button', { name: /delete/i }));
    expect(eventsApi.deleteEvent).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(eventsApi.deleteEvent).toHaveBeenCalledWith(1);
    });
  });

  it('switches cleanly between dedicated Admin tabs (Events & Inventory, Seat Capacity, Analytics & Schedule)', async () => {
    const user = userEvent.setup();
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([
      {
        id: 1,
        event_code: 'LOW-01',
        name: 'Indie Vinyl Fair',
        venue: 'Warehouse 9',
        category: 'concert',
        date_time: '2027-05-01T18:00:00Z',
        ticket_price: '25.00',
        seats_available: 0,
        created_at: '2026-12-12T00:00:00Z',
        updated_at: '2026-12-12T00:00:00Z',
      },
      {
        id: 2,
        event_code: 'CONF-02',
        name: 'Systems Builders Con',
        venue: 'Tech Hub',
        category: 'conference',
        date_time: '2027-06-01T10:00:00Z',
        ticket_price: '120.00',
        seats_available: 60,
        created_at: '2026-12-12T00:00:00Z',
        updated_at: '2026-12-12T00:00:00Z',
      },
    ]);
    vi.mocked(eventsApi.addEventSeats).mockResolvedValue({
      id: 1,
      event_code: 'LOW-01',
      name: 'Indie Vinyl Fair',
      venue: 'Warehouse 9',
      category: 'concert',
      date_time: '2027-05-01T18:00:00Z',
      ticket_price: '25.00',
      seats_available: 25,
      created_at: '2026-12-12T00:00:00Z',
      updated_at: '2026-12-12T00:00:00Z',
    });

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Indie Vinyl Fair')).toBeInTheDocument();

    // Switch to Seat Capacity tab and perform 1-click +25 restock
    await user.click(screen.getByRole('tab', { name: /seat capacity/i }));
    expect(screen.getByText(/capacity control center/i)).toBeInTheDocument();
    const capacityRow1 = screen.getByTestId('capacity-row-1');
    await user.click(within(capacityRow1).getByRole('button', { name: /\+25 seats/i }));
    await waitFor(() => {
      expect(eventsApi.addEventSeats).toHaveBeenCalledWith(1, 25);
    });

    // Switch to Analytics & Schedule tab
    await user.click(screen.getByRole('tab', { name: /analytics & schedule/i }));
    expect(screen.getByText(/category distribution/i)).toBeInTheDocument();
    expect(screen.getByText(/upcoming event schedule/i)).toBeInTheDocument();
  });

  it('prevents adding an event for a past date and shows validation error', async () => {
    const user = userEvent.setup();
    vi.mocked(eventsApi.searchEvents).mockResolvedValue([]);

    render(
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    );

    await screen.findByText(/no events created yet/i);
    await user.click(screen.getByRole('button', { name: /add event/i }));

    await user.type(screen.getByLabelText(/event code/i), 'PAST-99');
    await user.type(screen.getByLabelText(/event name/i), 'Retro Past Show');
    await user.type(screen.getByLabelText(/venue/i), 'Old Arena');
    await user.type(screen.getByLabelText(/date & time/i), '2020-01-15T18:00');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/past/i);
    expect(eventsApi.createEvent).not.toHaveBeenCalled();
  });
});
