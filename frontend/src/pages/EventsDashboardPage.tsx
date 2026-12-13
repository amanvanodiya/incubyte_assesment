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
  X,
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
import { formatRupees } from '../utils/currency';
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
  const [appliedFilters, setAppliedFilters] = useState<EventSearchParams>(EMPTY_FILTERS);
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
    setAppliedFilters(activeFilters);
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
    setAppliedFilters(EMPTY_FILTERS);
    loadUpcoming();
  };

  const removeSingleFilter = async (key: keyof EventSearchParams) => {
    const next = { ...appliedFilters, [key]: '' };
    setFilters(next);
    const hasRemaining = Object.values(next).some((v) => Boolean(v && String(v).trim()));
    if (!hasRemaining) {
      setAppliedFilters(EMPTY_FILTERS);
      await loadUpcoming();
    } else {
      await executeSearch(next);
    }
  };

  const activeFilterEntries = useMemo(
    () =>
      (Object.entries(appliedFilters) as [keyof EventSearchParams, string | undefined][]).filter(
        ([, val]) => Boolean(val && String(val).trim())
      ),
    [appliedFilters]
  );

  const handleBooked = (eventId: number, ticketsBooked: number) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, seats_available: Math.max(0, ev.seats_available - ticketsBooked) }
          : ev
      )
    );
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
    <div className="space-y-16 pb-10">
      {/* BRIGHT PASTEL HERO SECTION */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[#ECEAF2] bg-gradient-to-br from-[#EEE7FF] via-[#FAF9FF] to-[#FFE5F0]/70 px-6 py-10 sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[#9B6DFF]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-6 h-72 w-72 rounded-full bg-[#D7F36A]/45 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DDD2FE] bg-white/90 px-4 py-1.5 text-xs font-bold text-[#8155E8] shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Discover experiences. Find your people. Make memories.</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#252238] sm:text-5xl lg:text-6xl">
              Good Times Start With{' '}
              <span className="text-[#8155E8]">Great Plans.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#777487] sm:text-lg">
              Discover the events, experiences, and people that make every moment unforgettable.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#discover-search"
                className="inline-flex items-center gap-2 rounded-full bg-[#8155E8] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF]"
              >
                <span>Explore Events</span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={() => navigate(isAdmin ? '/admin' : '/my-bookings')}
                className="inline-flex items-center gap-2 rounded-full border border-[#ECEAF2] bg-white px-6 py-3 text-sm font-bold text-[#252238] shadow-xs transition hover:border-[#8155E8]/40 hover:text-[#8155E8]"
              >
                <Ticket className="h-4 w-4 text-[#8155E8]" />
                <span>{isAdmin ? 'Host an Event' : 'View My Tickets'}</span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="animate-float-slow lg:col-span-5"
          >
            <Ticket3DVisual event={featuredEvent} />
          </motion.div>
        </div>
      </section>

      {/* CLEAN WHITE SEARCH CONTAINER */}
      <section
        id="discover-search"
        className="scroll-mt-24 rounded-3xl border border-[#ECEAF2] bg-white p-5 card-shadow-soft sm:p-6"
      >
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#252238]">
              <Filter className="h-4 w-4 text-[#8155E8]" />
              <span>What are you looking for?</span>
            </div>
            <span className="text-xs font-medium text-[#777487]">
              Showing <strong className="text-[#252238]">{sortedEvents.length}</strong> live events
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#A5A2B1]" />
              <input
                type="text"
                placeholder="Search event name..."
                value={filters.name}
                onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-2.5 pl-10 pr-3 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              />
            </div>

            <input
              type="text"
              placeholder="Location / Venue..."
              value={filters.venue}
              onChange={(e) => setFilters((f) => ({ ...f, venue: e.target.value }))}
              className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
            />

            <select
              aria-label="Category"
              value={filters.category}
              onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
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
                placeholder="Min ₹"
                value={filters.min_price}
                onChange={(e) => setFilters((f) => ({ ...f, min_price: e.target.value }))}
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3 py-2.5 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              />
              <input
                type="number"
                min={0}
                placeholder="Max ₹"
                value={filters.max_price}
                onChange={(e) => setFilters((f) => ({ ...f, max_price: e.target.value }))}
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3 py-2.5 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#777487]">
              <label className="flex items-center gap-2">
                <span>From</span>
                <input
                  type="date"
                  value={filters.start_date}
                  onChange={(e) => setFilters((f) => ({ ...f, start_date: e.target.value }))}
                  className="rounded-xl border border-[#ECEAF2] bg-[#FAF9FF] px-2.5 py-1.5 text-xs text-[#252238] focus:border-[#8155E8] focus:outline-none"
                />
              </label>
              <label className="flex items-center gap-2">
                <span>To</span>
                <input
                  type="date"
                  value={filters.end_date}
                  onChange={(e) => setFilters((f) => ({ ...f, end_date: e.target.value }))}
                  className="rounded-xl border border-[#ECEAF2] bg-[#FAF9FF] px-2.5 py-1.5 text-xs text-[#252238] focus:border-[#8155E8] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-4 py-2 text-xs font-semibold text-[#777487] transition hover:border-[#8155E8]/40 hover:text-[#252238]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8155E8] px-5 py-2 text-xs font-bold text-white shadow-sm shadow-[#8155E8]/25 transition hover:bg-[#7143DF]"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Apply Filters</span>
              </button>
            </div>
          </div>

          {/* ACTIVE FILTER CHIPS */}
          {activeFilterEntries.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-[#ECEAF2] pt-3">
              <span className="text-xs font-semibold text-[#777487]">Active filters:</span>
              {activeFilterEntries.map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  data-testid={`active-filter-chip-${key}`}
                  onClick={() => removeSingleFilter(key)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD2FE] bg-[#EEE7FF] px-3 py-1 text-xs font-semibold text-[#6338D6] transition hover:bg-[#E4D9FF]"
                >
                  <span className="capitalize">{key.replace('_', ' ')}:</span>
                  <span>{value}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-[#8155E8] hover:underline"
              >
                Clear all
              </button>
            </div>
          )}
        </form>
      </section>

      {banner && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#C3EBD4] bg-[#E4F7EC] px-4 py-3 text-sm font-medium text-[#177245]">
          <span>{banner}</span>
          <Link to="/my-bookings" className="font-bold underline">
            Open My Tickets
          </Link>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* TRENDING & DISCOVERY GRID */}
      <section id="events-feed" className="scroll-mt-24 space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
              Live Schedule
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#252238] sm:text-3xl">
              What&apos;s Happening Right Now?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-[#ECEAF2] bg-white px-4 py-2 text-xs font-semibold text-[#252238] shadow-xs focus:border-[#8155E8] focus:outline-none"
            >
              <option value="soonest">Sort: Upcoming Soon</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="seats_desc">Most Seats Available</option>
            </select>

            <div className="inline-flex rounded-full border border-[#ECEAF2] bg-white p-1 shadow-xs">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setViewMode('grid')}
                className={`rounded-full p-1.5 transition ${
                  viewMode === 'grid'
                    ? 'bg-[#8155E8] text-white'
                    : 'text-[#777487] hover:text-[#252238]'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="List view"
                onClick={() => setViewMode('list')}
                className={`rounded-full p-1.5 transition ${
                  viewMode === 'list'
                    ? 'bg-[#8155E8] text-white'
                    : 'text-[#777487] hover:text-[#252238]'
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
                className="h-80 animate-pulse rounded-3xl border border-[#ECEAF2] bg-white"
              />
            ))}
          </div>
        ) : sortedEvents.length === 0 ? (
          <div className="rounded-3xl border border-[#ECEAF2] bg-white p-12 text-center card-shadow-soft space-y-3">
            <p className="font-display text-xl font-bold text-[#252238]">
              No events match your filters
            </p>
            <p className="text-sm text-[#777487]">
              Try clearing your filters to explore all upcoming live experiences.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-full bg-[#8155E8] px-5 py-2.5 text-xs font-bold text-white"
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

      {/* EXPLORE PASTEL CATEGORIES */}
      <section id="categories" className="scroll-mt-24 space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
            Curated Vibes
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#252238] sm:text-3xl">
            Explore Categories
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategorySelect(cat.queryCategory)}
              className={`group flex flex-col justify-between overflow-hidden rounded-3xl border p-4 text-left transition hover:-translate-y-1 card-shadow-soft ${cat.pastelCardClass}`}
            >
              <div className="mb-4 h-32 w-full overflow-hidden rounded-2xl">
                <img
                  src={cat.imageUrl}
                  alt={cat.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="space-y-1">
                <h3 className={`font-display text-lg font-bold ${cat.pillTextClass}`}>
                  {cat.title}
                </h3>
                <p className="text-xs text-[#777487]">{cat.subtitle}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED EDITORIAL SPOTLIGHT */}
      {featuredEvent && featuredVisual && (
        <section className="overflow-hidden rounded-[2rem] border border-[#ECEAF2] bg-white card-shadow-soft">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[260px] lg:col-span-6">
              <img
                src={featuredVisual.imageUrl}
                alt={featuredEvent.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-5 top-5 rounded-full bg-[#D7F36A] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#252238] shadow-xs">
                Featured Event
              </span>
            </div>

            <div className="flex flex-col justify-center space-y-5 p-7 sm:p-10 lg:col-span-6">
              <div className="space-y-2">
                <span className="inline-flex rounded-full bg-[#EEE7FF] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#8155E8]">
                  {featuredEvent.category} &middot; {featuredEvent.event_code}
                </span>
                <h2 className="font-display text-3xl font-bold text-[#252238]">
                  {featuredEvent.name}
                </h2>
                <p className="text-sm leading-relaxed text-[#777487]">
                  Happening at <strong className="text-[#252238]">{featuredEvent.venue}</strong> on{' '}
                  {new Date(featuredEvent.date_time).toLocaleString()}. Reserve your spot before
                  remaining seats sell out.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <span className="block text-xs font-medium text-[#777487]">Starting Price</span>
                  <span className="font-display text-3xl font-bold text-[#8155E8]">
                    {formatRupees(featuredEvent.ticket_price)}
                  </span>
                </div>
                <div>
                  <span className="block text-xs font-medium text-[#777487]">Availability</span>
                  <span className="font-display text-xl font-bold text-[#252238]">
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
                  className="inline-flex items-center gap-2 rounded-full bg-[#8155E8] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:opacity-50"
                >
                  <Ticket className="h-4 w-4" />
                  <span>Book Tickets</span>
                </button>
                <Link
                  to={`/events/${featuredEvent.id}`}
                  state={{ event: featuredEvent }}
                  className="inline-flex items-center gap-2 rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-5 py-3 text-sm font-bold text-[#252238] transition hover:border-[#8155E8] hover:text-[#8155E8]"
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
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
            Built for Reliability
          </span>
          <h2 className="font-display text-2xl font-bold text-[#252238] sm:text-3xl">
            Why Book With EventHub?
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Zap,
              bg: 'bg-[#EEE7FF] text-[#8155E8]',
              title: 'Instant Confirmation',
              desc: 'Row-locked PostgreSQL transactions confirm your seats in milliseconds.',
            },
            {
              icon: Lock,
              bg: 'bg-[#E4F0FF] text-[#2357B8]',
              title: 'Zero Overselling',
              desc: 'Live seat counts update atomically so you never lose a confirmed ticket.',
            },
            {
              icon: RefreshCw,
              bg: 'bg-[#E4F7EC] text-[#177245]',
              title: 'Flexible Cancellation',
              desc: 'Plans changed? Cancel any confirmed booking before the event starts.',
            },
            {
              icon: QrCode,
              bg: 'bg-[#FFF0E3] text-[#B85719]',
              title: 'Digital Ticket Pass',
              desc: 'Access your verified booking reference and pass anytime in My Tickets.',
            },
          ].map(({ icon: Icon, bg, title, desc }) => (
            <div
              key={title}
              className="rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-soft transition hover:-translate-y-1 hover:border-[#8155E8]/40"
            >
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${bg}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#252238]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#777487]">{desc}</p>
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
