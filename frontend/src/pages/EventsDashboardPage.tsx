import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Filter,
  LayoutGrid,
  List,
  Lock,
  QrCode,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Ticket,
  Zap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { fetchUpcomingEvents, searchEvents } from '../api/eventsApi';
import BookingModal from '../components/BookingModal';
import EventCard from '../components/EventCard';
import Ticket3DVisual from '../components/Ticket3DVisual';
import { useAuth } from '../context/AuthContext';
import type { EventItem, EventSearchParams } from '../types';
import { EXPLORE_CATEGORIES, getEventVisual } from '../utils/eventMedia';

const EMPTY_FILTERS: EventSearchParams = {
  name: '',
  venue: '',
  category: '',
  start_date: '',
  end_date: '',
  min_price: '',
  max_price: '',
};

type SortOption = 'soonest' | 'price_asc' | 'price_desc' | 'seats_desc';

export default function EventsDashboardPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventSearchParams>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>('soonest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const loadUpcoming = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUpcomingEvents();
      setEvents(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load upcoming events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUpcoming();
  }, [loadUpcoming]);

  const executeSearch = async (activeFilters: EventSearchParams) => {
    setLoading(true);
    setError(null);
    try {
      const normalized: EventSearchParams = {
        ...activeFilters,
        start_date: activeFilters.start_date
          ? new Date(activeFilters.start_date).toISOString()
          : '',
        end_date: activeFilters.end_date
          ? new Date(`${activeFilters.end_date}T23:59:59`).toISOString()
          : '',
      };
      const data = await searchEvents(normalized);
      setEvents(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to search events'));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    await executeSearch(filters);
  };

  const handleCategorySelect = async (category: string) => {
    const nextFilters = { ...EMPTY_FILTERS, category };
    setFilters(nextFilters);
    await executeSearch(nextFilters);
    document.getElementById('events-feed')?.scrollIntoView?.({ behavior: 'smooth' });
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    loadUpcoming();
  };

  const handleBooked = (eventId: number, ticketsBooked: number) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, seats_available: Math.max(0, ev.seats_available - ticketsBooked) }
          : ev
      )
    );
    setSelectedEvent(null);
    setBanner(`Booked ${ticketsBooked} ticket(s)! Your digital pass is ready in My Tickets.`);
  };

  const sortedEvents = useMemo(() => {
    const copy = [...events];
    switch (sortBy) {
      case 'price_asc':
        return copy.sort((a, b) => Number(a.ticket_price) - Number(b.ticket_price));
      case 'price_desc':
        return copy.sort((a, b) => Number(b.ticket_price) - Number(a.ticket_price));
      case 'seats_desc':
        return copy.sort((a, b) => b.seats_available - a.seats_available);
      case 'soonest':
      default:
        return copy.sort(
          (a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime()
        );
    }
  }, [events, sortBy]);

  const featuredEvent = useMemo(
    () =>
      sortedEvents.find(
        (ev) => ev.seats_available > 0 && new Date(ev.date_time).getTime() > Date.now()
      ) ?? sortedEvents[0] ?? null,
    [sortedEvents]
  );

  const featuredVisual = featuredEvent ? getEventVisual(featuredEvent) : null;

  return (
    <div className="space-y-16 pb-8">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0F0F18] px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#8B5CF6]/25 blur-[110px]" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#C4FF4D]/15 blur-[120px]" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-zinc-200">
              <Sparkles className="h-3.5 w-3.5 text-[#C4FF4D]" />
              <span>Discover experiences. Find your people. Make memories.</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Find Your Next{' '}
              <span className="bg-gradient-to-r from-[#C4FF4D] via-emerald-300 to-[#8B5CF6] bg-clip-text text-transparent">
                Unforgettable
              </span>{' '}
              Experience.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              From underground music scenes to unforgettable festivals, discover events worth
              stepping out for.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#discover-search"
                className="inline-flex items-center gap-2 rounded-full bg-[#C4FF4D] px-6 py-3 text-sm font-bold text-[#08080D] shadow-lg shadow-[#C4FF4D]/20 transition hover:brightness-95"
              >
                <span>Explore Events</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => navigate(isAdmin ? '/admin' : '/my-bookings')}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-purple-400/60 hover:bg-purple-500/15"
              >
                <Ticket className="h-4 w-4 text-purple-400" />
                <span>{isAdmin ? 'Host an Event' : 'View My Tickets'}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="animate-float-slow lg:col-span-5"
          >
            <Ticket3DVisual event={featuredEvent} />
          </motion.div>
        </div>
      </section>

      {/* INTERACTIVE GLASS SEARCH BAR */}
      <section
        id="discover-search"
        className="glass-panel rounded-3xl border border-white/10 p-5 shadow-2xl sm:p-6"
      >
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Filter className="h-4 w-4 text-[#C4FF4D]" />
              <span>Find Events Near You</span>
            </div>
            <span className="text-xs text-zinc-400">
              Showing <strong className="text-white">{sortedEvents.length}</strong> live matches
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search event name..."
                value={filters.name}
                onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-[#08080D] py-2.5 pl-10 pr-3 text-sm text-white placeholder-zinc-500 focus:border-[#C4FF4D] focus:outline-none"
              />
            </div>

            <input
              type="text"
              placeholder="Location / Venue..."
              value={filters.venue}
              onChange={(e) => setFilters((f) => ({ ...f, venue: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#08080D] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#C4FF4D] focus:outline-none"
            />

            <select
              aria-label="Category"
              value={filters.category}
              onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded-2xl border border-white/10 bg-[#08080D] px-3.5 py-2.5 text-sm text-white focus:border-[#C4FF4D] focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                placeholder="Min $"
                value={filters.min_price}
                onChange={(e) => setFilters((f) => ({ ...f, min_price: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-[#08080D] px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#C4FF4D] focus:outline-none"
              />
              <input
                type="number"
                min={0}
                placeholder="Max $"
                value={filters.max_price}
                onChange={(e) => setFilters((f) => ({ ...f, max_price: e.target.value }))}
                className="w-full rounded-2xl border border-white/10 bg-[#08080D] px-3 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#C4FF4D] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-400">
              <label className="flex items-center gap-2">
                <span>From</span>
                <input
                  type="date"
                  value={filters.start_date}
                  onChange={(e) => setFilters((f) => ({ ...f, start_date: e.target.value }))}
                  className="rounded-xl border border-white/10 bg-[#08080D] px-2.5 py-1.5 text-xs text-white focus:border-[#C4FF4D] focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2">
                <span>To</span>
                <input
                  type="date"
                  value={filters.end_date}
                  onChange={(e) => setFilters((f) => ({ ...f, end_date: e.target.value }))}
                  className="rounded-xl border border-white/10 bg-[#08080D] px-2.5 py-1.5 text-xs text-white focus:border-[#C4FF4D] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6] px-5 py-2 text-xs font-bold text-white shadow-lg shadow-purple-600/25 transition hover:bg-purple-500"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Apply Filters</span>
              </button>
            </div>
          </div>
        </form>
      </section>

      {banner && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#C4FF4D]/40 bg-[#C4FF4D]/10 px-4 py-3 text-sm text-[#C4FF4D]">
          <span>{banner}</span>
          <Link to="/my-bookings" className="font-bold underline">
            Open My Tickets
          </Link>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {/* TRENDING & DISCOVERY GRID */}
      <section id="events-feed" className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C4FF4D]">
              Live Schedule
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
              What&apos;s Happening Right Now?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-white/10 bg-[#11111A] px-3.5 py-2 text-xs font-semibold text-zinc-200 focus:border-[#C4FF4D] focus:outline-none"
            >
              <option value="soonest">Sort: Upcoming Soon</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="seats_desc">Most Seats Available</option>
            </select>

            <div className="inline-flex rounded-full border border-white/10 bg-[#11111A] p-1">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={`rounded-full p-1.5 transition ${
                  viewMode === 'grid' ? 'bg-[#C4FF4D] text-[#08080D]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={`rounded-full p-1.5 transition ${
                  viewMode === 'list' ? 'bg-[#C4FF4D] text-[#08080D]' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-3xl border border-white/10 bg-[#11111A]"
              />
            ))}
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#11111A] p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-white">No events match your filters</p>
            <p className="text-sm text-zinc-400">
              Try clearing your filters to explore all upcoming live experiences.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full bg-[#C4FF4D] px-5 py-2 text-xs font-bold text-[#08080D]"
            >
              Show All Upcoming Events
            </button>
          </div>
        ) : (
          <div
            data-testid="events-collection"
            data-view={viewMode}
            className={
              viewMode === 'list'
                ? 'space-y-4'
                : 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'
            }
          >
            {sortedEvents.map((event, index) => (
              <EventCard
                key={event.id}
                event={event}
                viewMode={viewMode}
                featured={viewMode === 'grid' && index === 0 && sortedEvents.length > 2}
                onBookClick={setSelectedEvent}
              />
            ))}
          </div>
        )}
      </section>

      {/* EXPLORE CATEGORIES */}
      <section id="categories" className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">
            Curated Vibes
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Explore Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.queryCategory)}
              className={`group relative h-52 overflow-hidden rounded-3xl border bg-gradient-to-br p-5 text-left transition hover:-translate-y-1 ${cat.accent}`}
            >
              <img
                src={cat.imageUrl}
                alt={cat.title}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-35 transition duration-500 group-hover:scale-110 group-hover:opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080D] via-[#08080D]/55 to-transparent" />
              <div className="relative flex h-full flex-col justify-end space-y-1">
                <h3 className="font-display text-lg font-bold text-white group-hover:text-[#C4FF4D]">
                  {cat.title}
                </h3>
                <p className="text-xs text-zinc-300">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED EDITORIAL SPOTLIGHT */}
      {featuredEvent && featuredVisual && (
        <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#11111A]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[260px] lg:col-span-6">
              <img
                src={featuredVisual.imageUrl}
                alt={featuredEvent.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#11111A]/90 hidden lg:block" />
              <span className="absolute left-5 top-5 rounded-full bg-[#C4FF4D] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#08080D]">
                Featured Event
              </span>
            </div>

            <div className="flex flex-col justify-center space-y-5 p-7 sm:p-10 lg:col-span-6">
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-purple-400">
                  {featuredEvent.category} &middot; {featuredEvent.event_code}
                </span>
                <h2 className="font-display text-3xl font-bold text-white">
                  {featuredEvent.name}
                </h2>
                <p className="text-sm text-zinc-300">
                  Happening at <strong className="text-white">{featuredEvent.venue}</strong> on{' '}
                  {new Date(featuredEvent.date_time).toLocaleString()}. Reserve your spot before
                  remaining seats sell out.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="block text-xs text-zinc-400">Starting Price</span>
                  <span className="font-display text-3xl font-bold text-[#C4FF4D]">
                    ${Number(featuredEvent.ticket_price).toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-zinc-400">Availability</span>
                  <span className="font-display text-xl font-bold text-white">
                    {featuredEvent.seats_available} seats
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  disabled={
                    featuredEvent.seats_available <= 0 ||
                    new Date(featuredEvent.date_time).getTime() <= Date.now()
                  }
                  onClick={() => setSelectedEvent(featuredEvent)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#C4FF4D] px-6 py-3 text-sm font-bold text-[#08080D] transition hover:brightness-95 disabled:opacity-50"
                >
                  <Ticket className="h-4 w-4" />
                  <span>Book Tickets</span>
                </button>
                <Link
                  to={`/events/${featuredEvent.id}`}
                  state={{ event: featuredEvent }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:border-purple-400"
                >
                  <span>Event Details</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* WHY CHOOSE US */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C4FF4D]">
            Built for Reliability
          </span>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Why Book With EventHub?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Zap,
              title: 'Instant Confirmation',
              desc: 'Row-locked PostgreSQL transactions confirm your seats in milliseconds.',
            },
            {
              icon: Lock,
              title: 'Zero Overselling',
              desc: 'Live seat counts update atomically so you never lose a confirmed ticket.',
            },
            {
              icon: RefreshCw,
              title: 'Flexible Cancellation',
              desc: 'Plans changed? Cancel any confirmed booking before the event starts.',
            },
            {
              icon: QrCode,
              title: 'Digital Ticket Pass',
              desc: 'Access your verified booking reference and pass anytime in My Tickets.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-3xl border border-white/10 bg-[#11111A] p-6 transition hover:border-purple-500/40"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/15 text-[#C4FF4D]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-white">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {selectedEvent && (
        <BookingModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}
