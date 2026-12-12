import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Resets window scroll position on route navigation and handles hash targets cleanly. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      const timer = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        el?.scrollIntoView?.({ behavior: 'smooth' });
      }, 60);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo?.({ top: 0, behavior: 'instant' as ScrollBehavior });
    return undefined;
  }, [pathname, hash]);

  return null;
}
