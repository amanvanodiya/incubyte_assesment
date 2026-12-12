import { Calendar, MapPin, Ticket, Users } from 'lucide-react';
import type { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  concert: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  conference: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  sports: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  theatre: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export default function EventCard({ event, onBookClick }: EventCardProps) {
  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isBookDisabled = hasStarted || isSoldOut;

  const badgeStyle =
    CATEGORY_COLORS[event.category.toLowerCase()] ||
    'bg-indigo-500/15 text-indigo-300 border-indigo-500/30';

  const buttonLabel = hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book';

  return (
    <article
      data-testid={`event-card-${event.id}`}
      className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg transition hover:border-indigo-500/50 hover:bg-slate-900"
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeStyle}`}
          >
            {event.category}
          </span>
          <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs text-slate-400">
            {event.event_code}
          </span>
        </div>

        <div>
          <h2 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">
            {event.name}
          </h2>
        </div>

        <dl className="space-y-2 text-sm text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <dd className="truncate">{event.venue}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <dd>{new Date(event.date_time).toLocaleString()}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 shrink-0 text-slate-400" />
            <dd
              className={
                isSoldOut
                  ? 'font-medium text-rose-400'
                  : event.seats_available <= 10
                    ? 'font-medium text-amber-300'
                    : 'text-emerald-300'
              }
            >
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        <div>
          <span className="block text-xs text-slate-400">Ticket Price</span>
          <span className="text-xl font-bold text-white">
            ${Number(event.ticket_price).toFixed(2)}
          </span>
        </div>

        <button
          type="button"
          disabled={isBookDisabled}
          onClick={() => onBookClick(event)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
        >
          <Ticket className="h-4 w-4" />
          <span>{buttonLabel}</span>
        </button>
      </div>
    </article>
  );
}
