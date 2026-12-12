import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#ECEAF2] bg-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5 text-[#252238]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8155E8] to-[#9B6DFF]">
              <Ticket className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-xl font-bold">EventHub</span>
          </Link>
          <p className="max-w-md font-display text-lg font-semibold text-[#252238]">
            Discover experiences. Find your people. Make memories.
          </p>
          <p className="max-w-md text-sm text-[#777487]">
            Real-time seat availability, instant digital booking confirmation, and easy
            pre-event cancellation.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8155E8]">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-[#777487]">
            <li>
              <Link to="/" onClick={() => window.scrollTo?.({ top: 0, behavior: 'smooth' })} className="transition hover:text-[#252238]">
                Discover Events
              </Link>
            </li>
            <li>
              <Link to="/#categories" className="transition hover:text-[#252238]">
                Categories
              </Link>
            </li>
            <li>
              <Link to="/my-bookings" className="transition hover:text-[#252238]">
                My Tickets
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8155E8]">
            Account &amp; Support
          </h3>
          <ul className="space-y-2 text-sm text-[#777487]">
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
          </ul>
        </div>
      </div>

      <div className="border-t border-[#ECEAF2] bg-[#FAF9FF] py-5 text-center text-xs text-[#777487]">
        &copy; {new Date().getFullYear()} EventHub &mdash; Built with TDD on FastAPI, PostgreSQL &amp; React.
      </div>
    </footer>
  );
}
