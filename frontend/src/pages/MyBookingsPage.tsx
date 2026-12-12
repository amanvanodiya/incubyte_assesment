import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Heart, MapPin, QrCode, Sparkles, Ticket, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/bookingsApi';
import { getApiErrorMessage } from '../api/client';
import { fetchUpcomingEvents } from '../api/eventsApi';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import type { BookingItem, EventItem } from '../types';
import { getEventVisual } from '../utils/eventMedia';

type HubTab = 'all' | 'upcoming' | 'history' | 'saved';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { savedIds, toggleSaved } = useWishlist();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<EventItem[]>([]);
  const [activeTab, setActiveTab] = useState<HubTab>('all');
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [myBookings, allUpcoming] = await Promise.all([
        fetchMyBookings(),
        fetchUpcomingEvents().catch(() => [] as EventItem[]),
      ]);
      setBookings(myBookings);
      setUpcomingEvents(allUpcoming);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your tickets'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (bookingId: number) => {
    setError(null);
    setNotice(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? { ...item, status: updated.status } : item))
      );
      setNotice('Booking cancelled and tickets returned to event availability.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not cancel booking'));
    } finally {
      setCancellingId(null);
    }
  };

  const canCancel = (booking: BookingItem): boolean => {
    if (booking.status !== 'confirmed' || !booking.event?.date_time) {
      return false;
    }
    return new Date(booking.event.date_time).getTime() > Date.now();
  };

  const upcomingConfirmedCount = useMemo(
    () => bookings.filter((b) => canCancel(b)).length,
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    if (activeTab === 'upcoming') {
      return bookings.filter((b) => canCancel(b));
    }
    if (activeTab === 'history') {
      return bookings.filter((b) => !canCancel(b));
    }
    return bookings;
  }, [bookings, activeTab]);

  const savedEvents = useMemo(
    () => upcomingEvents.filter((ev) => savedIds.includes(ev.id)),
    [upcomingEvents, savedIds]
  );

  return (
    <div className="space-y-8 pb-10">
      {/* PERSONAL EVENT HUB HEADER */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#11111A] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-purple-600/20 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C4FF4D]">
              <Sparkles className="h-3.5 w-3.5" />
              Personal Ticket Hub
            </span>
            <h1 className="font-display text-3xl font-bold text-white">
              Welcome back{user ? `, ${user.name}` : ''}
            </h1>
            <p className="text-sm text-zinc-400">
              Your digital passes, upcoming reservations, and saved experiences in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#08080D] px-4 py-3 text-center">
              <p className="font-display text-2xl font-bold text-[#C4FF4D]">
                {upcomingConfirmedCount}
              </p>
              <p className="text-[11px] text-zinc-400">Upcoming</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#08080D] px-4 py-3 text-center">
              <p className="font-display text-2xl font-bold text-white">{bookings.length}</p>
              <p className="text-[11px] text-zinc-400">Total Bookings</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#08080D] px-4 py-3 text-center">
              <p className="font-display text-2xl font-bold text-pink-400">{savedIds.length}</p>
              <p className="text-[11px] text-zinc-400">Saved</p>
            </div>
          </div>
        </div>
      </section>

      {/* TABS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All Bookings' },
              { id: 'upcoming', label: 'Upcoming Tickets' },
              { id: 'history', label: 'Past & Cancelled' },
              { id: 'saved', label: `Saved Events (${savedIds.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-[#C4FF4D] text-[#08080D]'
                  : 'border border-white/10 bg-[#11111A] text-zinc-300 hover:border-white/25 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
        >
          <Ticket className="h-3.5 w-3.5 text-[#C4FF4D]" />
          <span>Browse More Events</span>
        </Link>
      </div>

      {notice && (
        <div className="rounded-2xl border border-[#C4FF4D]/40 bg-[#C4FF4D]/10 px-4 py-3 text-sm text-[#C4FF4D]">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-3xl border border-white/10 bg-[#11111A]"
            />
          ))}
        </div>
      ) : activeTab === 'saved' ? (
        savedEvents.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#11111A] p-12 text-center space-y-3">
            <p className="font-display text-xl font-bold text-white">No saved events yet</p>
            <p className="text-sm text-zinc-400">
              Tap the heart icon on any event card to bookmark experiences here.
            </p>
            <Link
              to="/"
              className="inline-flex rounded-full bg-[#C4FF4D] px-5 py-2 text-xs font-bold text-[#08080D]"
            >
              Discover Events
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedEvents.map((ev) => {
              const visual = getEventVisual(ev);
              return (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-[#11111A] p-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={visual.imageUrl}
                      alt={ev.name}
                      className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/events/${ev.id}`}
                        state={{ event: ev }}
                        className="block truncate font-display font-bold text-white hover:text-[#C4FF4D]"
                      >
                        {ev.name}
                      </Link>
                      <p className="truncate text-xs text-zinc-400">{ev.venue}</p>
                      <p className="mt-0.5 text-xs font-semibold text-[#C4FF4D]">
                        ${Number(ev.ticket_price).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove saved event"
                    onClick={() => toggleSaved(ev.id)}
                    className="rounded-full border border-pink-500/40 bg-pink-500/15 p-2 text-pink-300"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-12 text-center space-y-3">
          <p className="font-display text-xl font-bold text-white">No bookings found</p>
          <p className="text-sm text-zinc-400">
            Explore upcoming concerts, conferences, sports, and theatre shows.
          </p>
          <Link
            to="/"
            className="inline-flex rounded-full bg-[#C4FF4D] px-5 py-2.5 text-xs font-bold text-[#08080D]"
          >
            Find Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const cancellable = canCancel(booking);
            const isCancelled = booking.status === 'cancelled';
            const visual = getEventVisual({
              id: booking.event_id,
              category: booking.event?.category ?? 'concert',
            });

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#11111A] transition hover:border-purple-500/40 md:flex-row"
              >
                <div className="relative h-36 w-full shrink-0 md:h-auto md:w-48">
                  <img
                    src={visual.imageUrl}
                    alt={booking.event?.name ?? `Event #${booking.event_id}`}
                    className="h-full w-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass} opacity-70`} />
                  <span className="absolute bottom-3 left-3 rounded-lg border border-white/20 bg-black/60 px-2 py-0.5 font-mono text-[11px] text-white backdrop-blur">
                    #EVT-{booking.id}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-white">
                        {booking.event?.name ?? `Event #${booking.event_id}`}
                      </h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          isCancelled
                            ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                            : 'border-[#C4FF4D]/40 bg-[#C4FF4D]/15 text-[#C4FF4D]'
                        }`}
                      >
                        {booking.status}
                      </span>
                      {booking.event?.event_code && (
                        <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                          {booking.event.event_code}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-300">
                      {booking.event?.venue && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-purple-400" />
                          {booking.event.venue}
                        </span>
                      )}
                      {booking.event?.date_time && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#C4FF4D]" />
                          {new Date(booking.event.date_time).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-zinc-500">
                      Booked on {new Date(booking.booked_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-5 border-t border-dashed border-white/15 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                    <div className="flex items-center gap-3">
                      {!isCancelled && (
                        <div className="hidden h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#08080D] text-[#C4FF4D] sm:flex">
                          <QrCode className="h-6 w-6" />
                        </div>
                      )}
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-zinc-400">
                          <strong className="text-white">{booking.tickets}</strong>{' '}
                          {booking.tickets === 1 ? 'ticket' : 'tickets'}
                        </p>
                        <p className="font-display text-xl font-bold text-white">
                          ${Number(booking.total_price).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {cancellable && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={() => handleCancel(booking.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500/25 disabled:opacity-60"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>{cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
