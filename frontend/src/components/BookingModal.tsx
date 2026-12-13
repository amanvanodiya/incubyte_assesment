import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, CheckCircle2, MapPin, Minus, Plus, QrCode, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookTickets } from '../api/bookingsApi';
import { getApiErrorMessage } from '../api/client';
import type { BookingItem, EventItem } from '../types';
import { formatRupees } from '../utils/currency';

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
  const totalAmount = unitPrice * safeTickets;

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#252238]/45 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-[#ECEAF2] bg-white p-6 shadow-2xl"
      >
        {/* PURPLE STEP PROGRESS INDICATOR */}
        <div
          data-testid="booking-step-indicator"
          className="mb-5 flex items-center gap-2 text-xs font-bold"
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              !confirmedBooking
                ? 'bg-[#8155E8] text-white'
                : 'bg-[#E4F7EC] text-[#177245]'
            }`}
          >
            <span>1. Select &amp; Review</span>
          </span>
          <span className="h-px flex-1 bg-[#ECEAF2]" />
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
              confirmedBooking
                ? 'bg-[#8155E8] text-white'
                : 'bg-[#FAF9FF] text-[#A5A2B1] border border-[#ECEAF2]'
            }`}
          >
            <span>2. Digital Pass</span>
          </span>
        </div>

        {confirmedBooking ? (
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#E4F7EC] text-[#177245]">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
                Digital Pass Issued
              </span>
              <h2 id="booking-modal-title" className="font-display text-2xl font-bold text-[#252238]">
                Booking Confirmed!
              </h2>
              <p className="text-sm text-[#777487]">
                Reference{' '}
                <span className="font-mono font-bold text-[#252238]">
                  #EVT-{confirmedBooking.id}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-dashed border-[#DDD2FE] bg-[#FAF9FF] p-4 text-left space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-[#252238]">{event.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777487]">
                    <MapPin className="h-3.5 w-3.5 text-[#8155E8]" />
                    {event.venue}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#777487]">
                    <Calendar className="h-3.5 w-3.5 text-[#8155E8]" />
                    {new Date(event.date_time).toLocaleString()}
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EEE7FF] text-[#8155E8]">
                  <QrCode className="h-7 w-7" />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#ECEAF2] pt-3 text-xs">
                <span className="text-[#777487]">
                  <strong className="text-[#252238]">{confirmedBooking.tickets}</strong> ticket(s)
                </span>
                <span className="font-display text-base font-bold text-[#8155E8]">
                  {formatRupees(confirmedBooking.total_price)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Link
                to="/my-bookings"
                onClick={onClose}
                className="flex-1 rounded-full bg-[#8155E8] px-4 py-2.5 text-center text-sm font-bold text-white shadow-sm shadow-[#8155E8]/25 hover:bg-[#7143DF]"
              >
                View My Tickets
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-4 py-2.5 text-sm font-semibold text-[#252238] hover:border-[#8155E8]/40"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="booking-modal-title" className="font-display text-xl font-bold text-[#252238]">
                  Book Tickets
                </h2>
                <p className="mt-0.5 text-sm text-[#777487]">
                  {event.name} &middot; {event.venue}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="rounded-full p-1.5 text-[#777487] hover:bg-[#FAF9FF] hover:text-[#252238]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="ticket-qty"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#777487]"
                >
                  Number of tickets (max {event.seats_available})
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease tickets"
                    onClick={() => adjustTickets(-1)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] text-[#252238] hover:border-[#8155E8]"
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
                    className="h-11 flex-1 rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3 text-center font-display text-lg font-bold text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase tickets"
                    onClick={() => adjustTickets(1)}
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] text-[#252238] hover:border-[#8155E8]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-4 text-sm">
                <div className="flex items-center justify-between text-[#777487]">
                  <span>Price per ticket</span>
                  <span className="font-semibold text-[#252238]">{formatRupees(unitPrice)}</span>
                </div>
                <div className="flex items-center justify-between border-t border-[#ECEAF2] pt-2">
                  <span className="font-semibold text-[#252238]">Total Amount</span>
                  <span className="font-display text-2xl font-bold text-[#8155E8]">
                    {formatRupees(totalAmount)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-5 py-2.5 text-sm font-semibold text-[#777487] hover:text-[#252238]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-[#8155E8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:opacity-60"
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
