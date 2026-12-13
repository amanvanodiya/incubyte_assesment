import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Calendar, Flame, Heart, MapPin, Ticket, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import type { EventItem } from '../types';
import { formatRupees } from '../utils/currency';
import { getEventVisual } from '../utils/eventMedia';

interface EventCardProps {
  event: EventItem;
  onBookClick: (event: EventItem) => void;
  viewMode?: 'grid' | 'list';
  featured?: boolean;
}

export default function EventCard({
  event,
  onBookClick,
  viewMode = 'grid',
  featured = false,
}: EventCardProps) {
  const { isSaved, toggleSaved } = useWishlist();
  const shouldReduceMotion = useReducedMotion();

  const hasStarted = new Date(event.date_time).getTime() <= Date.now();
  const isSoldOut = event.seats_available <= 0;
  const isBookDisabled = hasStarted || isSoldOut;
  const saved = isSaved(event.id);
  const visual = getEventVisual(event);

  const buttonLabel = hasStarted ? 'Started' : isSoldOut ? 'Sold Out' : 'Book';

  if (viewMode === 'list') {
    return (
      <motion.article
        data-testid={`event-card-${event.id}`}
        whileHover={shouldReduceMotion ? undefined : { y: -2 }}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[#ECEAF2] bg-white card-shadow-soft transition-all hover:border-[#8155E8]/40 hover:card-shadow-hover sm:flex-row"
      >
        <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-auto sm:w-64">
          <img
            src={visual.imageUrl}
            alt={event.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <span
            className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize shadow-xs ${visual.badgeClass}`}
          >
            {event.category}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-[#FAF9FF] border border-[#ECEAF2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#777487]">
                  {event.event_code}
                </span>
                {event.seats_available > 0 && event.seats_available <= 15 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0E3] px-2.5 py-0.5 text-[11px] font-semibold text-[#B85719]">
                    <Flame className="h-3 w-3" />
                    Fast Selling
                  </span>
                )}
              </div>
              <h3 className="font-display text-xl font-bold text-[#252238] transition-colors group-hover:text-[#8155E8]">
                {event.name}
              </h3>
            </div>

            <button
              type="button"
              aria-label="Save event"
              aria-pressed={saved}
              onClick={() => toggleSaved(event.id)}
              className={`rounded-full border p-2 transition ${
                saved
                  ? 'border-[#FF7D85]/40 bg-[#FFE5F0] text-[#E14A68]'
                  : 'border-[#ECEAF2] bg-[#FAF9FF] text-[#777487] hover:text-[#252238]'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-[#777487]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#8155E8]" />
              {event.venue}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#8155E8]" />
              {new Date(event.date_time).toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isSoldOut ? 'text-rose-600' : 'text-[#177245]'
              }`}
            >
              <Users className="h-4 w-4" />
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAF2] pt-4">
            <span className="font-display text-2xl font-bold text-[#252238]">
              {formatRupees(event.ticket_price)}
            </span>
            <div className="flex items-center gap-2">
              <Link
                to={`/events/${event.id}`}
                state={{ event }}
                className="inline-flex items-center gap-1 rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-4 py-2 text-xs font-semibold text-[#252238] transition hover:border-[#8155E8] hover:text-[#8155E8]"
              >
                <span>View Event</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                disabled={isBookDisabled}
                onClick={() => onBookClick(event)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#8155E8] px-5 py-2 text-xs font-bold text-white shadow-sm shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:cursor-not-allowed disabled:bg-[#ECEAF2] disabled:text-[#A5A2B1] disabled:shadow-none"
              >
                <Ticket className="h-3.5 w-3.5" />
                <span>{buttonLabel}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      data-testid={`event-card-${event.id}`}
      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={`group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#ECEAF2] bg-white card-shadow-soft transition-all hover:border-[#8155E8]/45 hover:card-shadow-hover ${
        featured ? 'md:col-span-2 lg:col-span-2' : ''
      }`}
    >
      <div>
        <div className={`relative overflow-hidden ${featured ? 'h-56' : 'h-48'}`}>
          <img
            src={visual.imageUrl}
            alt={event.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass}`} />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize shadow-xs ${visual.badgeClass}`}
              >
                {event.category}
              </span>
              {featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D7F36A] px-3 py-1 text-[11px] font-bold text-[#252238] shadow-xs">
                  <Flame className="h-3 w-3" />
                  Trending
                </span>
              )}
            </div>

            <button
              type="button"
              aria-label="Save event"
              aria-pressed={saved}
              onClick={() => toggleSaved(event.id)}
              className={`rounded-full border p-2 shadow-xs backdrop-blur transition active:scale-90 ${
                saved
                  ? 'border-[#FBCFE0] bg-[#FFE5F0] text-[#E14A68]'
                  : 'border-white/70 bg-white/90 text-[#777487] hover:text-[#252238]'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <span className="rounded-lg bg-white/90 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#252238] shadow-xs backdrop-blur">
              {event.event_code}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-xs backdrop-blur ${
                isSoldOut
                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                  : 'bg-[#E4F7EC]/95 text-[#177245] border border-[#C3EBD4]'
              }`}
            >
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-5">
          <h3 className="font-display text-xl font-bold text-[#252238] transition-colors group-hover:text-[#8155E8]">
            {event.name}
          </h3>

          <dl className="space-y-1.5 text-sm text-[#777487]">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#8155E8]" />
              <dd className="truncate">{event.venue}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-[#8155E8]" />
              <dd>{new Date(event.date_time).toLocaleString()}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#ECEAF2] px-5 py-4">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#A5A2B1]">
            From
          </span>
          <span className="font-display text-xl font-bold text-[#252238]">
            {formatRupees(event.ticket_price)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/events/${event.id}`}
            state={{ event }}
            className="inline-flex items-center gap-1 rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2 text-xs font-semibold text-[#252238] transition hover:border-[#8155E8] hover:text-[#8155E8]"
          >
            <span>View Event</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <button
            type="button"
            disabled={isBookDisabled}
            onClick={() => onBookClick(event)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#8155E8] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-[#8155E8]/25 transition hover:bg-[#7143DF] disabled:cursor-not-allowed disabled:bg-[#ECEAF2] disabled:text-[#A5A2B1] disabled:shadow-none"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
