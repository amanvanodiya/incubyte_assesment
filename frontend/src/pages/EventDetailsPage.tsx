import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Heart,
  MapPin,
  Share2,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { searchEvents } from '../api/eventsApi';
import BookingModal from '../components/BookingModal';
import EventCard from '../components/EventCard';
import { useWishlist } from '../context/WishlistContext';
import type { EventItem } from '../types';
import { getEventVisual } from '../utils/eventMedia';

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const initialStateEvent = (location.state as { event?: EventItem } | null)?.event ?? null;

  const { isSaved, toggleSaved } = useWishlist();
  const [events, setEvents] = useState<EventItem[]>(initialStateEvent ? [initialStateEvent] : []);
  const [loading, setLoading] = useState(!initialStateEvent);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<EventItem | null>(null);

  const numericId = Number(id);

  const loadEvents = useCallback(async () => {
    try {
      const data = await searchEvents({ include_past: true });
      setEvents(data);
    } catch (err) {
      if (!initialStateEvent) {
        setError(getApiErrorMessage(err, 'Failed to load event details'));
      }
    } finally {
      setLoading(false);
    }
  }, [initialStateEvent]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const event = useMemo(
    () => events.find((item) => item.id === numericId) ?? null,
    [events, numericId]
  );

  const similarEvents = useMemo(
    () =>
      event
        ? events
            .filter(
              (item) =>
                item.id !== event.id &&
                item.category.toLowerCase() === event.category.toLowerCase() &&
                new Date(item.date_time).getTime() > Date.now()
            )
            .slice(0, 3)
        : [],
    [events, event]
  );

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleBooked = (eventId: number, ticketsBooked: number) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, seats_available: Math.max(0, ev.seats_available - ticketsBooked) }
          : ev
      )
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-80 animate-pulse rounded-3xl border border-white/10 bg-[#11111A]" />
        <div className="h-48 animate-pulse rounded-3xl border border-white/10 bg-[#11111A]" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="rounded-3xl border border-white/10 bg-[#11111A] p-12 text-center space-y-4">
        <p className="font-display text-2xl font-bold text-white">Event not found</p>
        <p className="text-sm text-zinc-400">{error ?? 'This event may have been removed.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#C4FF4D] px-5 py-2.5 text-sm font-bold text-[#08080D]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Discover</span>
        </Link>
      </div>
    );
  }

  const visual = getEventVisual(event);
  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isDisabled = hasStarted || isSoldOut;
  const saved = isSaved(event.id);
  const ctaLabel = hasStarted ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets';

  return (
    <div className="space-y-12 pb-24 lg:pb-10">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Discover</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleSaved(event.id)}
            aria-label="Save event"
            aria-pressed={saved}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
              saved
                ? 'border-pink-500/50 bg-pink-500/20 text-pink-300'
                : 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
          >
            {copied ? <Check className="h-4 w-4 text-[#C4FF4D]" /> : <Share2 className="h-4 w-4" />}
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* HERO COVER */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10">
        <img
          src={visual.imageUrl}
          alt={event.name}
          className="h-72 w-full object-cover sm:h-96"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass}`} />
        <div className="absolute inset-x-6 bottom-6 space-y-3 sm:inset-x-10 sm:bottom-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize backdrop-blur ${visual.badgeClass}`}
            >
              {event.category}
            </span>
            <span className="rounded-lg border border-white/20 bg-black/50 px-2.5 py-1 font-mono text-xs text-zinc-200 backdrop-blur">
              {event.event_code}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
            {event.name}
          </h1>
        </div>
      </section>

      {/* BODY + STICKY BOOKING PANEL */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#11111A] p-4">
              <Calendar className="h-5 w-5 text-[#C4FF4D]" />
              <p className="mt-2 text-xs text-zinc-400">Date &amp; Time</p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {new Date(event.date_time).toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11111A] p-4">
              <MapPin className="h-5 w-5 text-purple-400" />
              <p className="mt-2 text-xs text-zinc-400">Venue</p>
              <p className="mt-0.5 text-sm font-semibold text-white">{event.venue}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#11111A] p-4">
              <Users className="h-5 w-5 text-emerald-400" />
              <p className="mt-2 text-xs text-zinc-400">Availability</p>
              <p className="mt-0.5 text-sm font-semibold text-white">
                {isSoldOut ? 'Sold Out (0 left)' : `${event.seats_available} seats remaining`}
              </p>
            </div>
          </div>

          <section className="rounded-3xl border border-white/10 bg-[#11111A] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">About This Experience</h2>
            <p className="leading-relaxed text-zinc-300">
              Join fellow attendees at <strong className="text-white">{event.venue}</strong> for{' '}
              <strong className="text-white">{event.name}</strong>. Your digital pass is issued
              immediately upon confirmation with guaranteed real-time seat allocation.
            </p>
            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#08080D] p-4 text-xs text-zinc-300">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#C4FF4D]" />
              <span>
                Free self-service cancellation is available from My Tickets any time before the
                event begins.
              </span>
            </div>
          </section>
        </div>

        {/* STICKY DESKTOP PANEL */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-24 rounded-3xl border border-white/15 bg-[#11111A] p-6 shadow-2xl space-y-5">
            <div className="flex items-baseline justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-zinc-400">
                  Standard Pass
                </span>
                <p className="font-display text-3xl font-bold text-white">
                  ${Number(event.ticket_price).toFixed(2)}
                </p>
              </div>
              <span className="rounded-full bg-[#C4FF4D]/15 px-3 py-1 text-xs font-semibold text-[#C4FF4D]">
                {isSoldOut ? 'Sold Out' : `${event.seats_available} left`}
              </span>
            </div>

            <button
              type="button"
              disabled={isDisabled}
              onClick={() => setBookingTarget(event)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C4FF4D] py-3.5 text-sm font-bold text-[#08080D] transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500"
            >
              <Ticket className="h-4 w-4" />
              <span>{ctaLabel}</span>
            </button>

            <p className="text-center text-xs text-zinc-400">
              Instant confirmation &bull; Price locked at booking
            </p>
          </div>
        </aside>
      </div>

      {/* SIMILAR EVENTS */}
      {similarEvents.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-white">Similar Events</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {similarEvents.map((item) => (
              <EventCard key={item.id} event={item} onBookClick={setBookingTarget} />
            ))}
          </div>
        </section>
      )}

      {/* MOBILE FIXED BOTTOM CTA */}
      <div className="glass-panel fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-white/10 px-4 py-3 lg:hidden">
        <div>
          <span className="block text-[11px] text-zinc-400">From</span>
          <span className="font-display text-xl font-bold text-white">
            ${Number(event.ticket_price).toFixed(2)}
          </span>
        </div>
        <button
          type="button"
          disabled={isDisabled}
          onClick={() => setBookingTarget(event)}
          className="inline-flex items-center gap-2 rounded-full bg-[#C4FF4D] px-6 py-2.5 text-sm font-bold text-[#08080D] disabled:bg-white/10 disabled:text-zinc-500"
        >
          <Ticket className="h-4 w-4" />
          <span>{ctaLabel}</span>
        </button>
      </div>

      {bookingTarget && (
        <BookingModal
          event={bookingTarget}
          onClose={() => setBookingTarget(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  );
}
