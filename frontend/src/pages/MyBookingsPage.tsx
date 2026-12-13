import { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Heart, MapPin, QrCode, Sparkles, Ticket, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/bookingsApi';
import { getApiErrorMessage } from '../api/client';
import { fetchUpcomingEvents } from '../api/eventsApi';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import type { BookingItem, EventItem } from '../types';
import { formatRupees } from '../utils/currency';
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
      {/* LIGHT PERSONAL EVENT HUB HEADER */}
      <section className="rounded-[2rem] border border-[#ECEAF2] bg-gradient-to-r from-[#EEE7FF] via-white to-[#FFE5F0]/60 p-6 card-shadow-soft sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
              <Sparkles className="h-3.5 w-3.5" />
              Personal Ticket Hub
            </span>
            <h1 className="font-display text-3xl font-bold text-[#252238]">
              Welcome back{user ? `, ${user.name}` : ''}
            </h1>
            <p className="text-sm text-[#777487]">
              Your digital passes, upcoming reservations, and saved experiences in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-[#DDD2FE] bg-white px-4 py-3 text-center shadow-xs">
              <p className="font-display text-2xl font-bold text-[#8155E8]">
                {upcomingConfirmedCount}
              </p>
              <p className="text-[11px] font-medium text-[#777487]">Upcoming</p>
            </div>
            <div className="rounded-2xl border border-[#ECEAF2] bg-white px-4 py-3 text-center shadow-xs">
              <p className="font-display text-2xl font-bold text-[#252238]">{bookings.length}</p>
              <p className="text-[11px] font-medium text-[#777487]">Total Bookings</p>
            </div>
            <div className="rounded-2xl border border-[#FBCFE0] bg-white px-4 py-3 text-center shadow-xs">
              <p className="font-display text-2xl font-bold text-[#B8326A]">{savedIds.length}</p>
              <p className="text-[11px] font-medium text-[#777487]">Saved</p>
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
                  ? 'bg-[#8155E8] text-white shadow-sm shadow-[#8155E8]/25'
                  : 'border border-[#ECEAF2] bg-white text-[#777487] hover:border-[#8155E8]/40 hover:text-[#252238]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#ECEAF2] bg-white px-4 py-2 text-xs font-semibold text-[#252238] shadow-xs hover:border-[#8155E8]"
        >
          <Ticket className="h-3.5 w-3.5 text-[#8155E8]" />
          <span>Browse More Events</span>
        </Link>
      </div>

      {notice && (
        <div className="rounded-2xl border border-[#C3EBD4] bg-[#E4F7EC] px-4 py-3 text-sm font-medium text-[#177245]">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-36 animate-pulse rounded-3xl border border-[#ECEAF2] bg-white"
            />
          ))}
        </div>
      ) : activeTab === 'saved' ? (
        savedEvents.length === 0 ? (
          <div className="rounded-3xl border border-[#ECEAF2] bg-white p-12 text-center card-shadow-soft space-y-3">
            <p className="font-display text-xl font-bold text-[#252238]">No saved events yet</p>
            <p className="text-sm text-[#777487]">
              Tap the heart icon on any event card to bookmark experiences here.
            </p>
            <Link
              to="/"
              className="inline-flex rounded-full bg-[#8155E8] px-5 py-2.5 text-xs font-bold text-white"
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
                  className="flex items-center justify-between gap-4 rounded-3xl border border-[#ECEAF2] bg-white p-4 card-shadow-soft"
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
                        className="block truncate font-display font-bold text-[#252238] hover:text-[#8155E8]"
                      >
                        {ev.name}
                      </Link>
                      <p className="truncate text-xs text-[#777487]">{ev.venue}</p>
                      <p className="mt-0.5 text-xs font-bold text-[#8155E8]">
                        {formatRupees(ev.ticket_price)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove saved event"
                    onClick={() => toggleSaved(ev.id)}
                    className="rounded-full border border-[#FBCFE0] bg-[#FFE5F0] p-2 text-[#E14A68]"
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                </div>
              );
            })}
          </div>
        )
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-12 text-center card-shadow-soft space-y-3">
          <p className="font-display text-xl font-bold text-[#252238]">No bookings found</p>
          <p className="text-sm text-[#777487]">
            Explore upcoming concerts, conferences, sports, and theatre shows.
          </p>
          <Link
            to="/"
            className="inline-flex rounded-full bg-[#8155E8] px-5 py-2.5 text-xs font-bold text-white"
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
                className="flex flex-col overflow-hidden rounded-3xl border border-[#ECEAF2] bg-white card-shadow-soft transition hover:border-[#8155E8]/40 md:flex-row"
              >
                <div className="relative h-36 w-full shrink-0 md:h-auto md:w-48">
                  <img
                    src={visual.imageUrl}
                    alt={booking.event?.name ?? `Event #${booking.event_id}`}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-3 left-3 rounded-lg bg-white/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#252238] shadow-xs backdrop-blur">
                    #EVT-{booking.id}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-bold text-[#252238]">
                        {booking.event?.name ?? `Event #${booking.event_id}`}
                      </h2>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${
                          isCancelled
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : 'border-[#C3EBD4] bg-[#E4F7EC] text-[#177245]'
                        }`}
                      >
                        {booking.status}
                      </span>
                      {booking.event?.event_code && (
                        <span className="rounded-md border border-[#ECEAF2] bg-[#FAF9FF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#777487]">
                          {booking.event.event_code}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[#777487]">
                      {booking.event?.venue && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-[#8155E8]" />
                          {booking.event.venue}
                        </span>
                      )}
                      {booking.event?.date_time && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[#8155E8]" />
                          {new Date(booking.event.date_time).toLocaleString()}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#A5A2B1]">
                      Booked on {new Date(booking.booked_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-5 border-t border-dashed border-[#ECEAF2] pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                    <div className="flex items-center gap-3">
                      {!isCancelled && (
                        <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-[#EEE7FF] text-[#8155E8] sm:flex">
                          <QrCode className="h-6 w-6" />
                        </div>
                      )}
                      <div className="text-left sm:text-right">
                        <p className="text-xs text-[#777487]">
                          <strong className="text-[#252238]">{booking.tickets}</strong>{' '}
                          {booking.tickets === 1 ? 'ticket' : 'tickets'}
                        </p>
                        <p className="font-display text-xl font-bold text-[#252238]">
                          {formatRupees(booking.total_price)}
                        </p>
                      </div>
                    </div>

                    {cancellable && (
                      <button
                        type="button"
                        disabled={cancellingId === booking.id}
                        onClick={() => handleCancel(booking.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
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
