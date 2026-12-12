import { useCallback, useEffect, useState } from 'react';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cancelBooking, fetchMyBookings } from '../api/bookingsApi';
import { getApiErrorMessage } from '../api/client';
import type { BookingItem } from '../types';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyBookings();
      setBookings(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your bookings'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: number) => {
    setError(null);
    setNotice(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((item) => (item.id === bookingId ? { ...item, status: updated.status } : item))
      );
      setNotice('Booking cancelled and seats returned to event availability.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not cancel booking'));
    } finally {
      setCancellingId(null);
    }
  };

  const canCancel = (booking: BookingItem): boolean => {
    if (booking.status !== 'confirmed') {
      return false;
    }
    if (!booking.event?.date_time) {
      return false;
    }
    return new Date(booking.event.date_time).getTime() > Date.now();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">My Bookings</h1>
          <p className="text-sm text-slate-400">
            Track your confirmed tickets and cancel upcoming reservations before the event starts.
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800"
        >
          <Ticket className="h-4 w-4 text-indigo-400" />
          <span>Browse Events</span>
        </Link>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50"
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-12 text-center space-y-3">
          <p className="text-lg font-semibold text-white">No bookings yet</p>
          <p className="text-sm text-slate-400">
            Explore upcoming events and reserve your first seat.
          </p>
          <Link
            to="/"
            className="inline-flex rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Find Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const cancellable = canCancel(booking);
            const isCancelled = booking.status === 'cancelled';

            return (
              <article
                key={booking.id}
                data-testid={`booking-card-${booking.id}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-bold text-white">
                      {booking.event?.name ?? `Event #${booking.event_id}`}
                    </h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        isCancelled
                          ? 'border-rose-500/30 bg-rose-500/15 text-rose-300'
                          : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {booking.status}
                    </span>
                    {booking.event?.event_code && (
                      <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-400">
                        {booking.event.event_code}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
                    {booking.event?.venue && (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" />
                        {booking.event.venue}
                      </span>
                    )}
                    {booking.event?.date_time && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        {new Date(booking.event.date_time).toLocaleString()}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500">
                    Booked on {new Date(booking.booked_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-5 border-t border-slate-800 pt-3 sm:border-t-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <p className="text-sm text-slate-300">
                      <span className="font-semibold text-white">{booking.tickets}</span>{' '}
                      {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </p>
                    <p className="text-lg font-bold text-indigo-300">
                      ${Number(booking.total_price).toFixed(2)}
                    </p>
                  </div>

                  {cancellable && (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => handleCancel(booking.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-sm font-semibold text-rose-300 transition hover:bg-rose-500/25 disabled:opacity-60"
                    >
                      <XCircle className="h-4 w-4" />
                      <span>{cancellingId === booking.id ? 'Cancelling...' : 'Cancel'}</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
