import { useState } from 'react';
import { Compass, LayoutGrid, LogOut, Menu, Search, ShieldCheck, Ticket, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-[#C4FF4D] text-[#08080D] font-semibold shadow-sm'
        : 'text-zinc-300 hover:text-white hover:bg-white/10'
    }`;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="glass-panel mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/10 px-4 py-2.5 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
        <Link to="/" className="flex items-center gap-2.5 text-white group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] via-fuchsia-500 to-pink-500 shadow-lg shadow-purple-500/25 transition-transform group-hover:scale-105">
            <Ticket className="h-5 w-5 text-white" />
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight">EventHub</span>
            <span className="h-2 w-2 rounded-full bg-[#C4FF4D]" aria-hidden="true" />
          </div>
        </Link>

        {isAuthenticated && (
          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navLinkClass}>
              <Compass className="h-4 w-4" />
              <span>Discover</span>
            </NavLink>
            <a
              href="/#categories"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-zinc-300 transition-all hover:bg-white/10 hover:text-white"
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Categories</span>
            </a>
            <NavLink to="/my-bookings" className={navLinkClass}>
              <Ticket className="h-4 w-4" />
              <span>My Tickets</span>
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <ShieldCheck className="h-4 w-4" />
                <span>Admin</span>
              </NavLink>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2.5">
          {isAuthenticated && user ? (
            <>
              <a
                href="/#discover-search"
                aria-label="Jump to event search"
                className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-300 transition hover:border-[#C4FF4D]/50 hover:text-white sm:inline-flex"
              >
                <Search className="h-4 w-4" />
              </a>

              <div className="hidden items-center gap-2.5 rounded-full border border-white/10 bg-white/5 py-1 pl-1.5 pr-3 sm:flex">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-fuchsia-500 text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-white">{user.name}</p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C4FF4D]">
                    {user.role}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-zinc-200 transition hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200 md:inline-flex"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>

              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 md:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full px-4 py-1.5 text-sm font-medium text-zinc-300 transition hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#C4FF4D] px-4 py-1.5 text-sm font-bold text-[#08080D] transition hover:brightness-95"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {isAuthenticated && mobileOpen && (
        <div className="glass-panel mx-auto mt-2 max-w-7xl space-y-2 rounded-2xl border border-white/10 p-4 md:hidden">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10"
          >
            <Compass className="h-4 w-4 text-[#C4FF4D]" />
            <span>Discover Events</span>
          </NavLink>
          <a
            href="/#categories"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10"
          >
            <LayoutGrid className="h-4 w-4 text-purple-400" />
            <span>Categories</span>
          </a>
          <NavLink
            to="/my-bookings"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10"
          >
            <Ticket className="h-4 w-4 text-pink-400" />
            <span>My Tickets</span>
          </NavLink>
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4 text-[#C4FF4D]" />
              <span>Admin Studio</span>
            </NavLink>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
}
