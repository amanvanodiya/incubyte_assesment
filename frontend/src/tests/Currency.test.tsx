import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import AdminEventModal from '../components/AdminEventModal';
import BookingModal from '../components/BookingModal';
import EventCard from '../components/EventCard';
import Ticket3DVisual from '../components/Ticket3DVisual';
import { WishlistProvider } from '../context/WishlistContext';
import { formatRupees } from '../utils/currency';

const SAMPLE_EVENT = {
  id: 1,
  event_code: 'CON-2027-01',
  name: 'Midnight Symphony Orchestra',
  venue: 'Grand Symphony Hall',
  category: 'concert',
  date_time: '2027-05-01T18:00:00Z',
  ticket_price: '5525.00',
  seats_available: 120,
  created_at: '2026-12-12T00:00:00Z',
  updated_at: '2026-12-12T00:00:00Z',
};

describe('INR Rupee Currency Formatting', () => {
  it('formats numeric and string amounts in Indian Rupees with grouping', () => {
    expect(formatRupees(5525)).toBe('₹5,525.00');
    expect(formatRupees('80.00')).toBe('₹80.00');
    expect(formatRupees(12665, 0)).toBe('₹12,665');
  });

  it('displays Rupee symbol instead of Dollar across EventCard, Ticket3DVisual, BookingModal, and AdminEventModal', () => {
    const { container } = render(
      <MemoryRouter>
        <WishlistProvider>
          <EventCard event={SAMPLE_EVENT} onBookClick={vi.fn()} />
          <Ticket3DVisual event={SAMPLE_EVENT} />
          <BookingModal event={SAMPLE_EVENT} onClose={vi.fn()} onBooked={vi.fn()} />
          <AdminEventModal initialEvent={null} onClose={vi.fn()} onSave={vi.fn()} />
        </WishlistProvider>
      </MemoryRouter>
    );

    expect(screen.getAllByText(/₹5,525\.00/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('₹5,525')).toBeInTheDocument();
    expect(screen.getByLabelText(/ticket price \(₹\)/i)).toBeInTheDocument();
    expect(container.textContent).not.toContain('$');
  });
});
