export interface EventVisual {
  imageUrl: string;
  gradientClass: string;
  badgeClass: string;
  label: string;
}

const CATEGORY_VISUALS: Record<string, EventVisual[]> = {
  concert: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-fuchsia-600/80 via-purple-700/70 to-[#08080D]',
      badgeClass: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/30',
      label: 'Music & Concerts',
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-violet-600/80 via-pink-600/60 to-[#08080D]',
      badgeClass: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/30',
      label: 'Music & Concerts',
    },
  ],
  conference: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-indigo-600/80 via-sky-700/65 to-[#08080D]',
      badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
      label: 'Tech & Startups',
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-cyan-600/80 via-indigo-700/65 to-[#08080D]',
      badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
      label: 'Tech & Startups',
    },
  ],
  sports: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-emerald-600/80 via-teal-700/65 to-[#08080D]',
      badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
      label: 'Sports & Arena',
    },
  ],
  theatre: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-amber-600/80 via-rose-700/65 to-[#08080D]',
      badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
      label: 'Art & Theatre',
    },
  ],
};

const FALLBACK_VISUAL: EventVisual = {
  imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  gradientClass: 'from-purple-600/80 via-indigo-800/70 to-[#08080D]',
  badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
  label: 'Live Experience',
};

export function getEventVisual(event: { id: number; category: string }): EventVisual {
  const pool = CATEGORY_VISUALS[event.category.toLowerCase()];
  if (!pool || pool.length === 0) {
    return FALLBACK_VISUAL;
  }
  return pool[Math.abs(event.id) % pool.length];
}

export interface CategoryShowcaseItem {
  id: string;
  title: string;
  subtitle: string;
  queryCategory: string;
  accent: string;
  imageUrl: string;
}

export const EXPLORE_CATEGORIES: CategoryShowcaseItem[] = [
  {
    id: 'concert',
    title: 'Music & Concerts',
    subtitle: 'Live bands, underground sets & amphitheatre nights',
    queryCategory: 'concert',
    accent: 'from-fuchsia-500/30 to-purple-600/30 border-fuchsia-500/30',
    imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'conference',
    title: 'Tech & Startups',
    subtitle: 'Engineering summits, AI talks & founder mixers',
    queryCategory: 'conference',
    accent: 'from-sky-500/30 to-indigo-600/30 border-sky-500/30',
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sports',
    title: 'Sports & Stadiums',
    subtitle: 'Championship finals, derbies & live arena energy',
    queryCategory: 'sports',
    accent: 'from-emerald-500/30 to-teal-600/30 border-emerald-500/30',
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'theatre',
    title: 'Art & Theatre',
    subtitle: 'Stage revivals, indie drama & cultural showcases',
    queryCategory: 'theatre',
    accent: 'from-amber-500/30 to-rose-600/30 border-amber-500/30',
    imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=800&q=80',
  },
];
