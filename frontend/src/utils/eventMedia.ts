export interface EventVisual {
  imageUrl: string;
  gradientClass: string;
  badgeClass: string;
  pastelBg: string;
  label: string;
}

const CATEGORY_VISUALS: Record<string, EventVisual[]> = {
  concert: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
      badgeClass: 'bg-[#EEE7FF] text-[#6338D6] border-[#DDD2FE]',
      pastelBg: 'bg-[#EEE7FF]',
      label: 'Music & Concerts',
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
      badgeClass: 'bg-[#FFE5F0] text-[#B8326A] border-[#FBCFE0]',
      pastelBg: 'bg-[#FFE5F0]',
      label: 'Music & Concerts',
    },
  ],
  conference: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
      badgeClass: 'bg-[#E4F0FF] text-[#2357B8] border-[#C9E0FE]',
      pastelBg: 'bg-[#E4F0FF]',
      label: 'Tech & Startups',
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
      badgeClass: 'bg-[#E4F0FF] text-[#2357B8] border-[#C9E0FE]',
      pastelBg: 'bg-[#E4F0FF]',
      label: 'Tech & Startups',
    },
  ],
  sports: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
      badgeClass: 'bg-[#E4F7EC] text-[#177245] border-[#C3EBD4]',
      pastelBg: 'bg-[#E4F7EC]',
      label: 'Sports & Stadiums',
    },
  ],
  theatre: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
      gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
      badgeClass: 'bg-[#FFF0E3] text-[#B85719] border-[#FDE0C8]',
      pastelBg: 'bg-[#FFF0E3]',
      label: 'Art & Culture',
    },
  ],
};

const FALLBACK_VISUAL: EventVisual = {
  imageUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
  gradientClass: 'from-[#252238]/65 via-transparent to-transparent',
  badgeClass: 'bg-[#EEE7FF] text-[#6338D6] border-[#DDD2FE]',
  pastelBg: 'bg-[#EEE7FF]',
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
  pastelCardClass: string;
  accent: string;
  pillTextClass: string;
  imageUrl: string;
}

export const EXPLORE_CATEGORIES: CategoryShowcaseItem[] = [
  {
    id: 'concert',
    title: 'Music & Concerts',
    subtitle: 'Live bands, acoustic sets & festival nights',
    queryCategory: 'concert',
    pastelCardClass: 'bg-[#EEE7FF] border-[#DDD2FE] hover:border-[#8155E8]',
    accent: 'bg-[#EEE7FF] border-[#DDD2FE]',
    pillTextClass: 'text-[#6338D6]',
    imageUrl: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'conference',
    title: 'Tech & Startups',
    subtitle: 'Engineering summits, AI talks & workshops',
    queryCategory: 'conference',
    pastelCardClass: 'bg-[#E4F0FF] border-[#C9E0FE] hover:border-[#4A8AF4]',
    accent: 'bg-[#E4F0FF] border-[#C9E0FE]',
    pillTextClass: 'text-[#2357B8]',
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'sports',
    title: 'Sports & Arena',
    subtitle: 'Championship finals, derbies & live energy',
    queryCategory: 'sports',
    pastelCardClass: 'bg-[#E4F7EC] border-[#C3EBD4] hover:border-[#249F61]',
    accent: 'bg-[#E4F7EC] border-[#C3EBD4]',
    pillTextClass: 'text-[#177245]',
    imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'theatre',
    title: 'Art & Culture',
    subtitle: 'Stage revivals, theatre & cultural showcases',
    queryCategory: 'theatre',
    pastelCardClass: 'bg-[#FFF0E3] border-[#FDE0C8] hover:border-[#E57C35]',
    accent: 'bg-[#FFF0E3] border-[#FDE0C8]',
    pillTextClass: 'text-[#B85719]',
    imageUrl: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=800&q=80',
  },
];
