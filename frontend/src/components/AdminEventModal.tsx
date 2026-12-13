import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { getApiErrorMessage } from '../api/client';
import type { EventFormInput, EventItem } from '../types';

interface AdminEventModalProps {
  initialEvent: EventItem | null;
  onClose: () => void;
  onSave: (payload: EventFormInput, editingId: number | null) => Promise<void>;
}

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function AdminEventModal({ initialEvent, onClose, onSave }: AdminEventModalProps) {
  const isEditing = Boolean(initialEvent);

  const [eventCode, setEventCode] = useState(initialEvent?.event_code ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState(initialEvent?.category ?? 'concert');
  const [dateTime, setDateTime] = useState(toDatetimeLocalValue(initialEvent?.date_time));
  const [ticketPrice, setTicketPrice] = useState(
    initialEvent ? String(Number(initialEvent.ticket_price)) : '500'
  );
  const [seatsAvailable, setSeatsAvailable] = useState(
    initialEvent ? String(initialEvent.seats_available) : '100'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!eventCode.trim() || !name.trim() || !venue.trim()) {
      setError('Please complete all required event details.');
      return;
    }

    const parsedDate = new Date(dateTime);
    if (!dateTime || Number.isNaN(parsedDate.getTime())) {
      setError('Please select a valid event date and time.');
      return;
    }
    if (!isEditing && parsedDate.getTime() <= Date.now()) {
      setError('Event date and time cannot be in the past.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        {
          event_code: eventCode.trim(),
          name: name.trim(),
          venue: venue.trim(),
          category: category.trim(),
          date_time: parsedDate.toISOString(),
          ticket_price: Number(ticketPrice),
          seats_available: Number(seatsAvailable),
        },
        initialEvent?.id ?? null
      );
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save event'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#252238]/45 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-lg rounded-3xl border border-[#ECEAF2] bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="admin-event-modal-title" className="font-display text-xl font-bold text-[#252238]">
            {isEditing ? 'Edit Event' : 'Create New Event'}
          </h2>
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
          <div role="alert" className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-event-code" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Event Code
              </label>
              <input
                id="admin-event-code"
                type="text"
                required
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="CON-2027-09"
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-event-category" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Category
              </label>
              <select
                id="admin-event-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="admin-event-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
              Event Name
            </label>
            <input
              id="admin-event-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Global AI Conference"
              className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-event-venue" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
              Venue
            </label>
            <input
              id="admin-event-venue"
              type="text"
              required
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Grand Convention Hall"
              className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="admin-event-datetime" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
              Date &amp; Time
            </label>
            <input
              id="admin-event-datetime"
              type="datetime-local"
              required
              min={!isEditing ? toDatetimeLocalValue(new Date().toISOString()) : undefined}
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="admin-event-price" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Ticket Price (&#8377;)
              </label>
              <input
                id="admin-event-price"
                type="number"
                min={0}
                step="0.01"
                required
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-event-seats" className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#777487]">
                Seats Available
              </label>
              <input
                id="admin-event-seats"
                type="number"
                min={0}
                step={1}
                required
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-sm text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              className="rounded-full bg-[#8155E8] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 hover:bg-[#7143DF] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
