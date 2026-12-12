import { Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0B0B12]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="space-y-4 md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-pink-500">
              <Ticket className="h-5 w-5 text-white" />
            </span>
            <span className="font-display text-xl font-bold">EventHub</span>
          </Link>
          <p className="max-w-md font-display text-lg font-medium text-zinc-200">
            Discover experiences. Find your people. Make memories.
          </p>
          <p className="max-w-md text-sm text-zinc-400">
            Real-time seat availability, instant digital booking confirmation, and hassle-free
            cancellation before showtime.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[#C4FF4D]">
            Explore
          </h3>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>
              <Link to="/" className="transition hover:text-white">
                Discover Events
              </Link>
            </li>
            <li>
              <a href="/#categories" className="transition hover:text-white">
                Categories
              </a>
            </li>
            <li>
              <Link to="/my-bookings" className="transition hover:text-white">
                My Tickets
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-purple-400">
            Account &amp; Support
          </h3>
          <ul className="space-y-2 text-sm text-zinc-400">
            <li>
              <Link to="/login" className="transition hover:text-white">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/register" className="transition hover:text-white">
                Create Account
              </Link>
            </li>
            <li>
              <span className="text-zinc-500">support@eventhub.local</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5 py-5 text-center text-xs text-zinc-500">
        &copy; {new Date().getFullYear()} EventHub &mdash; Built with TDD on FastAPI, PostgreSQL &amp; React.
      </div>
    </footer>
  );
}
