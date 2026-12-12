import { useState } from 'react';
import {
  BarChart3,
  ChevronDown,
  Compass,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const activeAdminTab = (() => {
    if (!location.pathname.startsWith('/admin')) return 'events';
    const tab = new URLSearchParams(location.search).get('tab');
    if (tab === 'capacity' || tab === 'analytics') return tab;
    return 'events';
  })();

  const adminNavItems = [
    { key: 'events', label: 'Events & Inventory', to: '/admin?tab=events', icon: LayoutGrid },
    { key: 'capacity', label: 'Seat Capacity', to: '/admin?tab=capacity', icon: Users },
    { key: 'analytics', label: 'Analytics & Schedule', to: '/admin?tab=analytics', icon: BarChart3 },
  ] as const;

  const adminTabClass = (key: string) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
      activeAdminTab === key
        ? 'bg-[#8155E8] text-white shadow-sm shadow-[#8155E8]/25'
        : 'text-[#777487] hover:bg-[#EEE7FF]/70 hover:text-[#252238]'
    }`;

  const scrollToTopSmooth = () => {
    setMobileOpen(false);
    setProfileOpen(false);
    window.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleHashJump = (sectionId: string) => {
    setMobileOpen(false);
    setProfileOpen(false);
    navigate(`/#${sectionId}`);
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView?.({ behavior: 'smooth' });
    }, 60);
  };

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    setProfileOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
      isActive
        ? 'bg-[#8155E8] text-white shadow-sm shadow-[#8155E8]/25'
        : 'text-[#777487] hover:bg-[#EEE7FF]/70 hover:text-[#252238]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#ECEAF2] light-nav-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to={isAdmin ? '/admin' : '/'}
          onClick={scrollToTopSmooth}
          className="flex items-center gap-2.5 text-[#252238] group"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#8155E8] to-[#9B6DFF] shadow-md shadow-[#8155E8]/25 transition-transform group-hover:scale-105">
            <Ticket className="h-5 w-5 text-white" />
          </span>
          <span className="font-display text-xl font-bold tracking-tight text-[#252238]">
            EventHub
          </span>
          {isAdmin && (
            <span className="rounded-full bg-[#EEE7FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8155E8]">
              Admin
            </span>
          )}
        </Link>

        {isAuthenticated && (
          <nav className="hidden items-center gap-1.5 md:flex">
            {isAdmin ? (
              <>
                {adminNavItems.map(({ key, label, to, icon: Icon }) => (
                  <NavLink key={key} to={to} onClick={scrollToTopSmooth} className={adminTabClass(key)}>
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </>
            ) : (
              <>
                <NavLink to="/" end onClick={scrollToTopSmooth} className={navLinkClass}>
                  <Compass className="h-4 w-4" />
                  <span>Discover</span>
                </NavLink>
                <Link
                  to="/#categories"
                  onClick={() => handleHashJump('categories')}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-[#777487] transition-all hover:bg-[#EEE7FF]/70 hover:text-[#252238]"
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>Categories</span>
                </Link>
                <NavLink to="/my-bookings" onClick={scrollToTopSmooth} className={navLinkClass}>
                  <Ticket className="h-4 w-4" />
                  <span>My Tickets</span>
                </NavLink>
              </>
            )}
          </nav>
        )}

        <div className="flex items-center gap-2.5">
          {isAuthenticated && user ? (
            <>
              {!isAdmin && (
                <button
                  type="button"
                  aria-label="Jump to event search"
                  onClick={() => handleHashJump('discover-search')}
                  className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#ECEAF2] bg-white text-[#777487] transition hover:border-[#8155E8] hover:text-[#8155E8] sm:inline-flex"
                >
                  <Search className="h-4 w-4" />
                </button>
              )}

              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#ECEAF2] bg-white py-1 pl-1.5 pr-3 text-left shadow-xs transition hover:border-[#8155E8]/40"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EEE7FF] text-xs font-bold text-[#8155E8]">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-[#252238]">{user.name}</p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8155E8]">
                      {user.role}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#777487]" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-[#ECEAF2] bg-white p-1.5 shadow-xl">
                    {isAdmin ? (
                      <Link
                        to="/admin"
                        onClick={scrollToTopSmooth}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#252238] hover:bg-[#FAF9FF]"
                      >
                        <ShieldCheck className="h-4 w-4 text-[#8155E8]" />
                        <span>Admin Studio</span>
                      </Link>
                    ) : (
                      <Link
                        to="/my-bookings"
                        onClick={scrollToTopSmooth}
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#252238] hover:bg-[#FAF9FF]"
                      >
                        <Ticket className="h-4 w-4 text-[#8155E8]" />
                        <span>My Tickets</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                aria-label="Toggle navigation menu"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#ECEAF2] bg-white text-[#252238] md:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-semibold text-[#777487] transition hover:text-[#252238]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-[#8155E8] px-4 py-2 text-sm font-bold text-white shadow-sm shadow-[#8155E8]/25 transition hover:bg-[#7143DF]"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {isAuthenticated && mobileOpen && (
        <div className="border-t border-[#ECEAF2] bg-white px-4 py-3 space-y-1.5 md:hidden">
          {isAdmin ? (
            <>
              {adminNavItems.map(({ key, label, to, icon: Icon }) => (
                <NavLink
                  key={key}
                  to={to}
                  onClick={scrollToTopSmooth}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#252238] hover:bg-[#FAF9FF]"
                >
                  <Icon className="h-4 w-4 text-[#8155E8]" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </>
          ) : (
            <>
              <NavLink
                to="/"
                end
                onClick={scrollToTopSmooth}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#252238] hover:bg-[#FAF9FF]"
              >
                <Compass className="h-4 w-4 text-[#8155E8]" />
                <span>Discover Events</span>
              </NavLink>
              <button
                type="button"
                onClick={() => handleHashJump('categories')}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#252238] hover:bg-[#FAF9FF]"
              >
                <LayoutGrid className="h-4 w-4 text-[#8155E8]" />
                <span>Categories</span>
              </button>
              <NavLink
                to="/my-bookings"
                onClick={scrollToTopSmooth}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#252238] hover:bg-[#FAF9FF]"
              >
                <Ticket className="h-4 w-4 text-[#8155E8]" />
                <span>My Tickets</span>
              </NavLink>
            </>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-600"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
}
