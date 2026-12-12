import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin, Sparkles, Ticket } from 'lucide-react';
import type { EventItem } from '../types';
import { getEventVisual } from '../utils/eventMedia';

interface Ticket3DVisualProps {
  event?: EventItem | null;
}

export default function Ticket3DVisual({ event }: Ticket3DVisualProps) {
  const shouldReduceMotion = useReducedMotion();
  const title = event?.name ?? 'Midnight Symphony Orchestra';
  const venue = event?.venue ?? 'Grand Symphony Hall';
  const code = event?.event_code ?? 'CON-2027-01';
  const price = event ? `$${Number(event.ticket_price).toFixed(0)}` : '$65';
  const dateLabel = event
    ? new Date(event.date_time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    : 'Upcoming';
  const visual = getEventVisual(event ?? { id: 1, category: 'concert' });

  return (
    <div className="perspective-1000 relative mx-auto w-full max-w-[360px] select-none">
      <div className="pointer-events-none absolute -inset-6 rounded-full bg-gradient-to-tr from-[#8B5CF6]/30 via-fuchsia-500/20 to-[#C4FF4D]/20 blur-3xl" />

      <motion.div
        whileHover={shouldReduceMotion ? undefined : { rotateY: -8, rotateX: 6, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="preserve-3d relative overflow-hidden rounded-3xl border border-white/15 bg-[#12121C] shadow-[0_30px_80px_rgba(0,0,0,0.65)]"
      >
        <div className="relative h-48 overflow-hidden">
          <img
            src={visual.imageUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${visual.gradientClass}`} />
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-[#C4FF4D] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#08080D]">
            <Sparkles className="h-3 w-3" />
            <span>VIP Digital Pass</span>
          </div>
          <span className="absolute right-4 top-4 rounded-lg border border-white/20 bg-black/45 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur">
            {code}
          </span>
        </div>

        <div className="relative space-y-4 p-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C4FF4D]">
              Admit One &middot; Verified Entry
            </p>
            <h3 className="mt-1 line-clamp-1 font-display text-xl font-bold text-white">
              {title}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs text-zinc-300">
            <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2">
              <Calendar className="h-3.5 w-3.5 text-purple-400" />
              <span className="truncate">{dateLabel}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-2">
              <MapPin className="h-3.5 w-3.5 text-[#C4FF4D]" />
              <span className="truncate">{venue}</span>
            </div>
          </div>

          <div className="relative flex items-center justify-between border-t border-dashed border-white/15 pt-4">
            <span className="absolute -left-8 -top-3 h-6 w-6 rounded-full bg-[#08080D]" />
            <span className="absolute -right-8 -top-3 h-6 w-6 rounded-full bg-[#08080D]" />
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-zinc-400">
                Starting At
              </span>
              <span className="font-display text-2xl font-bold text-white">{price}</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-purple-500/30 bg-purple-500/15 px-3 py-2 text-xs font-semibold text-purple-200">
              <Ticket className="h-4 w-4 text-[#C4FF4D]" />
              <span>Instant QR</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
