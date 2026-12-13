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
import { formatRupees } from '../utils/currency';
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
        <div className="h-80 animate-pulse rounded-3xl border border-[#ECEAF2] bg-white" />
        <div className="h-48 animate-pulse rounded-3xl border border-[#ECEAF2] bg-white" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="rounded-3xl border border-[#ECEAF2] bg-white p-12 text-center card-shadow-soft space-y-4">
        <p className="font-display text-2xl font-bold text-[#252238]">Event not found</p>
        <p className="text-sm text-[#777487]">{error ?? 'This event may have been removed.'}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#8155E8] px-5 py-2.5 text-sm font-bold text-white"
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
          className="inline-flex items-center gap-2 rounded-full border border-[#ECEAF2] bg-white px-4 py-2 text-xs font-semibold text-[#252238] shadow-xs transition hover:border-[#8155E8]/40 hover:text-[#8155E8]"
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
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold shadow-xs transition ${
              saved
                ? 'border-[#FBCFE0] bg-[#FFE5F0] text-[#E14A68]'
                : 'border-[#ECEAF2] bg-white text-[#252238] hover:border-[#8155E8]/40'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            <span>{saved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEAF2] bg-white px-4 py-2 text-xs font-semibold text-[#252238] shadow-xs transition hover:border-[#8155E8]/40"
          >
            {copied ? <Check className="h-4 w-4 text-[#177245]" /> : <Share2 className="h-4 w-4 text-[#8155E8]" />}
            <span>{copied ? 'Link Copied' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* HERO COVER */}
      <section className="relative overflow-hidden rounded-[2rem] border border-[#ECEAF2] card-shadow-soft">
        <img
          src={visual.imageUrl}
          alt={event.name}
          className="h-72 w-full object-cover sm:h-96"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass}`} />
        <div className="absolute inset-x-6 bottom-6 space-y-3 sm:inset-x-10 sm:bottom-10">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize shadow-xs ${visual.badgeClass}`}
            >
              {event.category}
            </span>
            <span className="rounded-lg bg-white/90 px-2.5 py-1 font-mono text-xs font-semibold text-[#252238] shadow-xs backdrop-blur">
              {event.event_code}
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white drop-shadow sm:text-5xl">
            {event.name}
          </h1>
        </div>
      </section>

      {/* BODY + STICKY WHITE BOOKING CARD */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#ECEAF2] bg-white p-4 card-shadow-soft">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EEE7FF] text-[#8155E8]">
                <Calendar className="h-4 w-4" />
              </div>
              <p className="mt-2.5 text-xs font-medium text-[#777487]">Date &amp; Time</p>
              <p className="mt-0.5 text-sm font-bold text-[#252238]">
                {new Date(event.date_time).toLocaleString()}
              </p>
            </div>

            <div className="rounded-2xl border border-[#ECEAF2] bg-white p-4 card-shadow-soft">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE5F0] text-[#B8326A]">
                <MapPin className="h-4 w-4" />
              </div>
              <p className="mt-2.5 text-xs font-medium text-[#777487]">Venue</p>
              <p className="mt-0.5 text-sm font-bold text-[#252238]">{event.venue}</p>
            </div>

            <div className="rounded-2xl border border-[#ECEAF2] bg-white p-4 card-shadow-soft">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E4F7EC] text-[#177245]">
                <Users className="h-4 w-4" />
              </div>
              <p className="mt-2.5 text-xs font-medium text-[#777487]">Availability</p>
              <p className="mt-0.5 text-sm font-bold text-[#252238]">
                {isSoldOut ? 'Sold Out (0 left)' : `${event.seats_available} seats remaining`}
              </p>
            </div>
          </div>

          <section className="rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-soft sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#252238]">
              About This Experience
            </h2>
            <p className="leading-relaxed text-[#777487]">
              Join fellow attendees at <strong className="text-[#252238]">{event.venue}</strong> for{' '}
              <strong className="text-[#252238]">{event.name}</strong>. Your digital pass is issued
              immediately upon confirmation with guaranteed real-time seat allocation.
            </p>
            <div className="flex items-center gap-2.5 rounded-2xl border border-[#DDD2FE] bg-[#FAF9FF] p-4 text-xs font-medium text-[#252238]">
              <ShieldCheck className="h-5 w-5 shrink-0 text-[#8155E8]" />
              <span>
                Free self-service cancellation is available from My Tickets any time before the
                event begins.
              </span>
            </div>
          </section>
        </div>

        {/* STICKY DESKTOP PANEL */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-24 rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-hover space-y-5">
            <div className="flex items-baseline justify-between border-b border-[#ECEAF2] pb-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#777487]">
                  Standard Pass
                </span>
                <p className="font-display text-3xl font-bold text-[#252238]">
                  {formatRupees(event.ticket_price)}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  isSoldOut ? 'bg-rose-100 text-rose-700' : 'bg-[#EEE7FF] text-[#8155E8]'
                }`}
              >
                {isSoldOut ? 'Sold Out' : `${event.seats_available} left`}
              </span>
            </div>

            <button
              type="button"
              disabled={isDisabled}
              onClick={() => setBookingTarget(event)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#8155E8] py-3.5 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:cursor-not-allowed disabled:bg-[#ECEAF2] disabled:text-[#A5A2B1] disabled:shadow-none"
            >
              <Ticket className="h-4 w-4" />
              <span>{ctaLabel}</span>
            </button>

            <p className="text-center text-xs text-[#777487]">
              Instant confirmation &bull; Price locked at booking
            </p>
          </div>
        </aside>
      </div>

      {/* SIMILAR EVENTS */}
      {similarEvents.length > 0 && (
        <section className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#252238]">Similar Events</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {similarEvents.map((item) => (
              <EventCard key={item.id} event={item} onBookClick={setBookingTarget} />
            ))}
          </div>
        </section>
      )}

      {/* MOBILE FIXED BOTTOM CTA */}
      <div className="light-nav-blur fixed inset-x-0 bottom-0 z-30 flex items-center justify-between border-t border-[#ECEAF2] px-4 py-3 lg:hidden">
        <div>
          <span className="block text-[11px] font-medium text-[#777487]">From</span>
          <span className="font-display text-xl font-bold text-[#252238]">
            {formatRupees(event.ticket_price)}
          </span>
        </div>
        <button
          type="button"
          disabled={isDisabled}
          onClick={() => setBookingTarget(event)}
          className="inline-flex items-center gap-2 rounded-full bg-[#8155E8] px-6 py-2.5 text-sm font-bold text-white shadow-sm disabled:bg-[#ECEAF2] disabled:text-[#A5A2B1]"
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
