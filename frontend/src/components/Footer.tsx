import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useOptionalAuth } from '../context/AuthContext';

export default function Footer() {
  const auth = useOptionalAuth();
  const isAdmin = Boolean(auth?.isAdmin);
  const scrollToTop = () => window.scrollTo?.({ top: 0, behavior: 'smooth' });

  return (
    <footer className="mt-20 border-t border-[#ECEAF2] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <Link to={isAdmin ? '/admin' : '/'} onClick={scrollToTop} className="inline-flex items-center gap-2.5 text-[#252238]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8155E8] to-[#9B6DFF]">
              <Ticket className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-xl font-bold">EventHub</span>
            {isAdmin && (
              <span className="rounded-full bg-[#EEE7FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8155E8]">
                Admin
              </span>
            )}
          </Link>
          <p className="max-w-md font-display text-lg font-semibold text-[#252238]">
            {isAdmin
              ? 'Event operations, live seat capacity, and scheduling.'
              : 'Discover experiences. Find your people. Make memories.'}
          </p>
          <p className="max-w-md text-sm text-[#777487]">
            {isAdmin
              ? 'Dedicated administrator workspace for event inventory management, capacity restocking, and analytics.'
              : 'Real-time seat availability, instant digital booking confirmation, and easy pre-event cancellation.'}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8155E8]">
            {isAdmin ? 'Admin Workspace' : 'Explore'}
          </h3>
          <ul className="space-y-2 text-sm text-[#777487]">
            {isAdmin ? (
              <>
                <li>
                  <Link to="/admin?tab=events" onClick={scrollToTop} className="transition hover:text-[#252238]">
                    Events &amp; Inventory
                  </Link>
                </li>
                <li>
                  <Link to="/admin?tab=capacity" onClick={scrollToTop} className="transition hover:text-[#252238]">
                    Seat Capacity
                  </Link>
                </li>
                <li>
                  <Link to="/admin?tab=analytics" onClick={scrollToTop} className="transition hover:text-[#252238]">
                    Analytics &amp; Schedule
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/" onClick={scrollToTop} className="transition hover:text-[#252238]">
                    Discover Events
                  </Link>
                </li>
                <li>
                  <Link to="/#categories" className="transition hover:text-[#252238]">
                    Categories
                  </Link>
                </li>
                <li>
                  <Link to="/my-bookings" onClick={scrollToTop} className="transition hover:text-[#252238]">
                    My Tickets
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8155E8]">
            {isAdmin ? 'Admin Controls' : 'Account & Support'}
          </h3>
          <ul className="space-y-2 text-sm text-[#777487]">
            {isAdmin ? (
              <>
                <li>
                  <Link to="/admin" onClick={scrollToTop} className="transition hover:text-[#252238]">
                    Admin Studio
                  </Link>
                </li>
                <li>
                  <span className="text-[#A5A2B1]">support@eventhub.local</span>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to="/login" className="transition hover:text-[#252238]">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="transition hover:text-[#252238]">
                    Create Account
                  </Link>
                </li>
                <li>
                  <span className="text-[#A5A2B1]">support@eventhub.local</span>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#ECEAF2] bg-[#FAF9FF] py-5 text-center text-xs text-[#777487]">
        &copy; {new Date().getFullYear()} EventHub &mdash; Built with TDD on FastAPI, PostgreSQL &amp; React.
      </div>
    </footer>
  );
}
