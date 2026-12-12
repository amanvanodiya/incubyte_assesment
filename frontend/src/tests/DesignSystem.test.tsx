import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import { AuthProvider } from '../context/AuthContext';
import { WishlistProvider, useWishlist } from '../context/WishlistContext';
import { EXPLORE_CATEGORIES, getEventVisual } from '../utils/eventMedia';

function WishlistHarness() {
  const { savedIds, toggleSaved, isSaved } = useWishlist();
  return (
    <div>
      <span data-testid="saved-count">{savedIds.length}</span>
      <span data-testid="is-saved-1">{String(isSaved(1))}</span>
      <button type="button" onClick={() => toggleSaved(1)}>
        Toggle Event 1
      </button>
    </div>
  );
}

describe('Design System & Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('toggles saved events in WishlistContext and persists to localStorage', async () => {
    const user = userEvent.setup();
    render(
      <WishlistProvider>
        <WishlistHarness />
      </WishlistProvider>
    );

    expect(screen.getByTestId('saved-count')).toHaveTextContent('0');
    await user.click(screen.getByRole('button', { name: /toggle event 1/i }));
    expect(screen.getByTestId('saved-count')).toHaveTextContent('1');
    expect(screen.getByTestId('is-saved-1')).toHaveTextContent('true');

    await user.click(screen.getByRole('button', { name: /toggle event 1/i }));
    expect(screen.getByTestId('saved-count')).toHaveTextContent('0');
  });

  it('renders user navigation links for standard users and focused admin navigation for admins', () => {
    localStorage.setItem('eventhub_access_token', 'tok');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 2, name: 'Attendee', email: 'u@e.com', role: 'user', created_at: '' })
    );

    const { unmount } = render(
      <MemoryRouter>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('EventHub')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /discover/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /categories/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my tickets/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
    unmount();

    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 1, name: 'Admin', email: 'a@e.com', role: 'admin', created_at: '' })
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /events & inventory/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /seat capacity/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /analytics & schedule/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /live events/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /discover/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /my tickets/i })).not.toBeInTheDocument();
  });

  it('renders admin-only Footer links when signed in as admin', () => {
    localStorage.setItem('eventhub_access_token', 'tok');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 1, name: 'Admin', email: 'a@e.com', role: 'admin', created_at: '' })
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <Footer />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /events & inventory/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /discover events/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /my tickets/i })).not.toBeInTheDocument();
  });

  it('renders Footer with brand tagline and navigation links', () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(screen.getByText(/discover experiences\. find your people\. make memories\./i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /discover events/i })).toBeInTheDocument();
  });

  it('resolves category visuals with pastel light-theme styling and fallback gracefully', () => {
    const concert = getEventVisual({ id: 1, category: 'concert' });
    const unknown = getEventVisual({ id: 99, category: 'underground' });

    expect(concert.imageUrl).toContain('https://');
    expect(concert.badgeClass).toBeTruthy();
    expect(concert.pastelBg).toBeTruthy();
    expect(unknown.gradientClass).toBeTruthy();
    expect(EXPLORE_CATEGORIES.every((c) => c.pastelCardClass)).toBe(true);
  });
});
