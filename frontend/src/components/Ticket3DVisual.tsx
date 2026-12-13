import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin, Sparkles, Ticket } from 'lucide-react';
import type { EventItem } from '../types';
import { formatRupees } from '../utils/currency';
import { getEventVisual } from '../utils/eventMedia';

interface Ticket3DVisualProps {
  event?: EventItem | null;
}

export default function Ticket3DVisual({ event }: Ticket3DVisualProps) {
  const shouldReduceMotion = useReducedMotion();
  const title = event?.name ?? 'Midnight Symphony Orchestra';
  const venue = event?.venue ?? 'Grand Symphony Hall';
  const code = event?.event_code ?? 'CON-2027-01';
  const price = event ? formatRupees(event.ticket_price, 0) : formatRupees(5525, 0);
  const dateLabel = event
    ? new Date(event.date_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'Upcoming';
  const visual = getEventVisual(event ?? { id: 1, category: 'concert' });

  return (
    <div className="perspective-1000 relative mx-auto w-full max-w-[360px] select-none">
      <div className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-[#EEE7FF] via-[#FFE5F0] to-[#E4F0FF] opacity-90 blur-2xl" />

      <motion.div
        whileHover={shouldReduceMotion ? undefined : { rotateY: -6, rotateX: 4, scale: 1.015 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="preserve-3d relative overflow-hidden rounded-3xl border border-[#ECEAF2] bg-white shadow-[0_24px_60px_-15px_rgba(129,85,232,0.22)]"
      >
        <div className="relative h-48 overflow-hidden">
          <img src={visual.imageUrl} alt={title} className="h-full w-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass}`} />
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-[#D7F36A] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#252238] shadow-sm">
            <Sparkles className="h-3 w-3" />
            <span>Digital Pass</span>
          </div>
          <span className="absolute right-4 top-4 rounded-lg bg-white/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#252238] shadow-sm backdrop-blur">
            {code}
          </span>
        </div>

        <div className="relative space-y-4 p-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8155E8]">
              Admit One &middot; Instant QR
            </p>
            <h3 className="mt-1 line-clamp-1 font-display text-xl font-bold text-[#252238]">
              {title}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs text-[#252238]">
            <div className="flex items-center gap-1.5 rounded-xl bg-[#FAF9FF] border border-[#ECEAF2] px-3 py-2 font-medium">
              <Calendar className="h-3.5 w-3.5 text-[#8155E8]" />
              <span className="truncate">{dateLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-[#FAF9FF] border border-[#ECEAF2] px-3 py-2 font-medium">
              <MapPin className="h-3.5 w-3.5 text-[#FF7D85]" />
              <span className="truncate">{venue}</span>
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-dashed border-[#ECEAF2] pt-4">
            <span className="absolute -left-8 -top-3 h-6 w-6 rounded-full border border-[#ECEAF2] bg-[#FAF9FF]" />
            <span className="absolute -right-8 -top-3 h-6 w-6 rounded-full border border-[#ECEAF2] bg-[#FAF9FF]" />
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#777487]">
                Ticket Price
              </span>
              <span className="font-display text-2xl font-bold text-[#252238]">{price}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-[#EEE7FF] px-3.5 py-2 text-xs font-bold text-[#8155E8]">
              <Ticket className="h-4 w-4" />
              <span>Verified Entry</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
