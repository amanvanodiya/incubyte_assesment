import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, Link } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Navbar from '../components/Navbar';
import ScrollToTop from '../components/ScrollToTop';
import { AuthProvider } from '../context/AuthContext';

describe('Navigation Scroll & Favicon UX', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('eventhub_access_token', 'tok');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 1, name: 'Alice', email: 'a@e.com', role: 'user', created_at: '' })
    );
    window.scrollTo = vi.fn();
  });

  it('scrolls to top when navigating between routes (e.g. View Event)', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Link to="/events/1">View Event</Link>} />
          <Route path="/events/:id" element={<div>Event Details</div>} />
        </Routes>
      </MemoryRouter>
    );

    vi.mocked(window.scrollTo).mockClear();
    await user.click(screen.getByRole('link', { name: /view event/i }));

    expect(screen.getByText('Event Details')).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' });
  });

  it('scrolls to top when clicking Discover or EventHub brand in Navbar', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </MemoryRouter>
    );

    vi.mocked(window.scrollTo).mockClear();
    await user.click(screen.getByRole('link', { name: /discover/i }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('configures custom EventHub SVG favicon instead of default browser cache', () => {
    const indexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
    const faviconExists = fs.existsSync(path.resolve(process.cwd(), 'public/favicon.svg'));

    expect(indexHtml).toContain('href="/favicon.svg"');
    expect(faviconExists).toBe(true);
  });
});
