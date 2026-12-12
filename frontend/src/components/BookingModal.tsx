import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, CheckCircle2, MapPin, Minus, Plus, QrCode, Ticket, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookTickets } from '../api/bookingsApi';
import { getApiErrorMessage } from '../api/client';
import type { BookingItem, EventItem } from '../types';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (eventId: number, ticketsBooked: number) => void;
}

export default function BookingModal({ event, onClose, onBooked }: BookingModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  const unitPrice = Number(event.ticket_price);
  const safeTickets = Number.isFinite(tickets) ? tickets : 0;
  const totalPrice = (unitPrice * safeTickets).toFixed(2);

  const adjustTickets = (delta: number) => {
    setTickets((prev) => Math.min(event.seats_available, Math.max(1, prev + delta)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!Number.isInteger(tickets) || tickets < 1 || tickets > event.seats_available) {
      setError(`Choose a whole number between 1 and ${event.seats_available}`);
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookTickets(event.id, tickets);
      setConfirmedBooking(booking);
      onBooked(event.id, tickets);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not complete booking'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-white/15 bg-[#11111A] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.7)]"
      >
        {confirmedBooking ? (
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#C4FF4D]/15 text-[#C4FF4D]">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C4FF4D]">
                Digital Pass Issued
              </span>
              <h2 id="booking-modal-title" className="font-display text-2xl font-bold text-white">
                Booking Confirmed!
              </h2>
              <p className="text-sm text-zinc-400">
                Reference <span className="font-mono font-semibold text-white">#EVT-{confirmedBooking.id}</span>
              </p>
            </div>

            <div className="rounded-2xl border border-dashed border-white/20 bg-[#08080D] p-4 text-left space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-white">{event.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-purple-400" />
                    {event.venue}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                    <Calendar className="h-3.5 w-3.5 text-[#C4FF4D]" />
                    {new Date(event.date_time).toLocaleString()}
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#C4FF4D]">
                  <QrCode className="h-7 w-7" />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="text-zinc-400">
                  <strong className="text-white">{confirmedBooking.tickets}</strong> ticket(s)
                </span>
                <span className="font-display text-base font-bold text-[#C4FF4D]">
                  ${Number(confirmedBooking.total_price).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to="/my-bookings"
                onClick={onClose}
                className="flex-1 rounded-full bg-[#C4FF4D] px-4 py-2.5 text-center text-sm font-bold text-[#08080D] hover:brightness-95"
              >
                View My Tickets
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-200 hover:bg-white/10"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#C4FF4D]">
                  <Ticket className="h-3.5 w-3.5" />
                  <span>Step 1 &bull; Select &amp; Review</span>
                </span>
                <h2 id="booking-modal-title" className="mt-1 font-display text-xl font-bold text-white">
                  Book Tickets
                </h2>
                <p className="mt-0.5 text-sm text-zinc-400">
                  {event.name} &middot; {event.venue}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="ticket-qty"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-300"
                >
                  Number of tickets (max {event.seats_available})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease tickets"
                    onClick={() => adjustTickets(-1)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#08080D] text-white hover:border-[#C4FF4D]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="ticket-qty"
                    type="number"
                    min={1}
                    max={event.seats_available}
                    step={1}
                    required
                    value={tickets}
                    onChange={(e) => setTickets(Number(e.target.value))}
                    className="h-11 flex-1 rounded-2xl border border-white/10 bg-[#08080D] px-3 text-center font-display text-lg font-bold text-white focus:border-[#C4FF4D] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase tickets"
                    onClick={() => adjustTickets(1)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#08080D] text-white hover:border-[#C4FF4D]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-white/10 bg-[#08080D] p-4 text-sm">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Price per ticket</span>
                  <span className="text-white">${unitPrice.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="font-semibold text-zinc-300">Total Amount</span>
                  <span className="font-display text-2xl font-bold text-[#C4FF4D]">
                    ${totalPrice}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#C4FF4D] px-6 py-2.5 text-sm font-bold text-[#08080D] transition hover:brightness-95 disabled:opacity-60"
                >
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
