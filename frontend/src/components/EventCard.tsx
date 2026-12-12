import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Calendar, Flame, Heart, MapPin, Ticket, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import type { EventItem } from '../types';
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
        className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#11111A] transition-colors hover:border-[#8B5CF6]/50 sm:flex-row"
      >
        <div className="relative h-48 w-full shrink-0 overflow-hidden sm:h-auto sm:w-64">
          <img
            src={visual.imageUrl}
            alt={event.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass} opacity-75`} />
          <span
            className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize backdrop-blur ${visual.badgeClass}`}
          >
            {event.category}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                  {event.event_code}
                </span>
                {event.seats_available > 0 && event.seats_available <= 15 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                    <Flame className="h-3 w-3" />
                    Fast Selling
                  </span>
                )}
              </div>
              <h3 className="font-display text-xl font-bold text-white group-hover:text-[#C4FF4D] transition-colors">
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
                  ? 'border-pink-500/50 bg-pink-500/20 text-pink-400'
                  : 'border-white/10 bg-white/5 text-zinc-400 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-purple-400" />
              {event.venue}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#C4FF4D]" />
              {new Date(event.date_time).toLocaleString()}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                isSoldOut ? 'text-rose-400' : 'text-emerald-300'
              }`}
            >
              <Users className="h-4 w-4" />
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="font-display text-2xl font-bold text-white">
              ${Number(event.ticket_price).toFixed(2)}
            </span>
            <div className="flex items-center gap-2">
              <Link
                to={`/events/${event.id}`}
                state={{ event }}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-2 text-xs font-semibold text-zinc-200 transition hover:border-white/30 hover:text-white"
              >
                <span>View Event</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                disabled={isBookDisabled}
                onClick={() => onBookClick(event)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C4FF4D] px-4 py-2 text-xs font-bold text-[#08080D] transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500"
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
      whileHover={shouldReduceMotion ? undefined : { y: -6 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className={`group flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#11111A] shadow-xl transition-colors hover:border-[#8B5CF6]/60 ${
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
          <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass} opacity-80`} />

          <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize backdrop-blur ${visual.badgeClass}`}
              >
                {event.category}
              </span>
              {featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C4FF4D] px-2.5 py-0.5 text-[11px] font-bold text-[#08080D]">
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
              className={`rounded-full border p-2 backdrop-blur transition active:scale-90 ${
                saved
                  ? 'border-pink-500/60 bg-pink-500/25 text-pink-300'
                  : 'border-white/15 bg-black/40 text-white/80 hover:bg-black/60 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
            <span className="rounded-lg border border-white/15 bg-black/50 px-2 py-0.5 font-mono text-[11px] text-zinc-200 backdrop-blur">
              {event.event_code}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold backdrop-blur ${
                isSoldOut
                  ? 'bg-rose-500/30 text-rose-200 border border-rose-400/40'
                  : 'bg-black/50 text-emerald-300 border border-emerald-400/30'
              }`}
            >
              {isSoldOut ? '0 seats left' : `${event.seats_available} seats left`}
            </span>
          </div>
        </div>

        <div className="space-y-3 p-5">
          <h3 className="font-display text-xl font-bold text-white transition-colors group-hover:text-[#C4FF4D]">
            {event.name}
          </h3>

          <dl className="space-y-1.5 text-sm text-zinc-300">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-purple-400" />
              <dd className="truncate">{event.venue}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-[#C4FF4D]" />
              <dd>{new Date(event.date_time).toLocaleString()}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-white/10 px-5 py-4">
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-zinc-400">From</span>
          <span className="font-display text-xl font-bold text-white">
            ${Number(event.ticket_price).toFixed(2)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/events/${event.id}`}
            state={{ event }}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-purple-400/60 hover:text-white"
          >
            <span>View Event</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <button
            type="button"
            disabled={isBookDisabled}
            onClick={() => onBookClick(event)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#C4FF4D] px-4 py-2 text-xs font-bold text-[#08080D] transition hover:brightness-95 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500"
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}
