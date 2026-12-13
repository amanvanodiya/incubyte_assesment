import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  LayoutGrid,
  MapPin,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  searchEvents,
  updateEvent,
} from '../api/eventsApi';
import AdminEventModal from '../components/AdminEventModal';
import type { EventFormInput, EventItem } from '../types';
import { formatRupees } from '../utils/currency';

type AdminStatusFilter = 'all' | 'upcoming' | 'sold_out' | 'past';
type AdminTabKey = 'events' | 'capacity' | 'analytics';

const ADMIN_TABS: { id: AdminTabKey; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'events', label: 'Events & Inventory', icon: LayoutGrid },
  { id: 'capacity', label: 'Seat Capacity', icon: Users },
  { id: 'analytics', label: 'Analytics & Schedule', icon: BarChart3 },
];

export default function AdminPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab: AdminTabKey =
    rawTab === 'capacity' || rawTab === 'analytics' ? rawTab : 'events';

  const setActiveTab = (tab: AdminTabKey) => {
    setSearchParams({ tab }, { replace: true });
  };

  const [events, setEvents] = useState<EventItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seatInputs, setSeatInputs] = useState<Record<number, string>>({});

  const loadAllEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await searchEvents({ include_past: true });
      setEvents(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllEvents();
  }, [loadAllEvents]);

  const metrics = useMemo(() => {
    const now = Date.now();
    const upcomingEvents = events
      .filter((e) => new Date(e.date_time).getTime() > now)
      .sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime());
    const pastCount = events.length - upcomingEvents.length;
    const totalSeats = events.reduce((acc, e) => acc + e.seats_available, 0);
    const soldOutEvents = events.filter((e) => e.seats_available === 0);
    const lowCapacityEvents = events.filter(
      (e) => e.seats_available > 0 && e.seats_available <= 15 && new Date(e.date_time).getTime() > now
    );
    const healthyCount = events.filter(
      (e) => e.seats_available > 15 && new Date(e.date_time).getTime() > now
    ).length;

    const avgPrice =
      events.length > 0
        ? events.reduce((acc, e) => acc + Number(e.ticket_price), 0) / events.length
        : 0;

    const byCategory = events.reduce<Record<string, number>>((acc, ev) => {
      const key = ev.category.toLowerCase();
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    const sortedCapacityEvents = [...events].sort((a, b) => a.seats_available - b.seats_available);

    return {
      totalEvents: events.length,
      upcomingCount: upcomingEvents.length,
      upcomingEvents,
      pastCount,
      totalSeats,
      soldOutCount: soldOutEvents.length,
      lowCapacityCount: lowCapacityEvents.length,
      healthyCount,
      avgPrice,
      sortedCapacityEvents,
      attentionEvents: [...soldOutEvents, ...lowCapacityEvents].slice(0, 4),
      byCategory,
    };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = Date.now();

    return events.filter((ev) => {
      if (
        q &&
        !ev.name.toLowerCase().includes(q) &&
        !ev.event_code.toLowerCase().includes(q) &&
        !ev.venue.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (categoryFilter && ev.category.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      const isPast = new Date(ev.date_time).getTime() <= now;
      if (statusFilter === 'upcoming') return !isPast;
      if (statusFilter === 'past') return isPast;
      if (statusFilter === 'sold_out') return ev.seats_available === 0;
      return true;
    });
  }, [events, searchQuery, categoryFilter, statusFilter]);

  const handleSaveEvent = async (payload: EventFormInput, editingId: number | null) => {
    setNotice(null);
    if (editingId !== null) {
      const updated = await updateEvent(editingId, payload);
      setEvents((prev) => prev.map((ev) => (ev.id === editingId ? updated : ev)));
      setNotice(`Updated event "${updated.name}".`);
    } else {
      const created = await createEvent(payload);
      setEvents((prev) => [...prev, created]);
      setNotice(`Created event "${created.name}".`);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setError(null);
    setNotice(null);
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== deleteTarget.id));
      setNotice(`Deleted event "${deleteTarget.name}".`);
      setDeleteTarget(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete event'));
    } finally {
      setDeleting(false);
    }
  };

  const handleAddSeats = async (eventId: number, explicitAmount?: number) => {
    setError(null);
    setNotice(null);
    const amount = explicitAmount ?? Number(seatInputs[eventId] || 10);
    if (!Number.isInteger(amount) || amount < 1) {
      setError('Seats to add must be a whole number of at least 1');
      return;
    }

    try {
      const updated = await addEventSeats(eventId, amount);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      if (explicitAmount === undefined) {
        setSeatInputs((prev) => ({ ...prev, [eventId]: '' }));
      }
      setNotice(`Added ${amount} seats to "${updated.name}".`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add seats'));
    }
  };

  const openCreateModal = () => {
    setEditingEvent(null);
    setModalOpen(true);
  };

  const openEditModal = (event: EventItem) => {
    setEditingEvent(event);
    setModalOpen(true);
  };

  const getEventStatusBadge = (event: EventItem) => {
    const isPast = new Date(event.date_time).getTime() <= Date.now();
    if (isPast) {
      return (
        <span className="rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-2.5 py-0.5 text-[11px] font-bold text-[#777487]">
          Past
        </span>
      );
    }
    if (event.seats_available === 0) {
      return (
        <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
          Sold Out
        </span>
      );
    }
    return (
      <span className="rounded-full border border-[#C3EBD4] bg-[#E4F7EC] px-2.5 py-0.5 text-[11px] font-bold text-[#177245]">
        Upcoming
      </span>
    );
  };

  return (
    <div className="space-y-8 pb-10">
      {/* ADMIN HEADER */}
      <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-[#ECEAF2] bg-gradient-to-r from-[#EEE7FF]/70 via-white to-[#E4F0FF]/60 p-6 card-shadow-soft sm:flex-row sm:items-center sm:p-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
            <ShieldCheck className="h-4 w-4" />
            Admin Studio
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#252238]">
            Manage Events &amp; Capacity
          </h1>
          <p className="mt-1 text-sm text-[#777487]">
            Create events, update pricing or schedules, restock seat capacity, and monitor inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#8155E8] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Event</span>
        </button>
      </div>

      {/* REAL-DATA OVERVIEW ANALYTICS */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-5 card-shadow-soft">
          <div className="flex items-center justify-between text-[#777487]">
            <span className="text-xs font-bold uppercase tracking-wider">Total Events</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEE7FF] text-[#8155E8]">
              <BarChart3 className="h-4 w-4" />
            </div>
          </div>
          <p data-testid="admin-kpi-total-events" className="mt-2 font-display text-3xl font-bold text-[#252238]">
            {metrics.totalEvents}
          </p>
        </div>

        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-5 card-shadow-soft">
          <div className="flex items-center justify-between text-[#777487]">
            <span className="text-xs font-bold uppercase tracking-wider">Upcoming</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E4F0FF] text-[#2357B8]">
              <Calendar className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#8155E8]">
            {metrics.upcomingCount}
          </p>
        </div>

        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-5 card-shadow-soft">
          <div className="flex items-center justify-between text-[#777487]">
            <span className="text-xs font-bold uppercase tracking-wider">Available Seats</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E4F7EC] text-[#177245]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#177245]">
            {metrics.totalSeats}
          </p>
        </div>

        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-5 card-shadow-soft">
          <div className="flex items-center justify-between text-[#777487]">
            <span className="text-xs font-bold uppercase tracking-wider">Sold Out</span>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFE5F0] text-[#B8326A]">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#B8326A]">
            {metrics.soldOutCount}
          </p>
        </div>
      </div>

      {notice && (
        <div className="rounded-2xl border border-[#C3EBD4] bg-[#E4F7EC] px-4 py-3 text-sm font-medium text-[#177245]">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* ADMIN SECTION TABS */}
      <div
        role="tablist"
        aria-label="Admin workspace sections"
        className="flex flex-wrap items-center gap-2 rounded-3xl border border-[#ECEAF2] bg-white p-2 card-shadow-soft"
      >
        {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                isSelected
                  ? 'bg-[#8155E8] text-white shadow-sm shadow-[#8155E8]/25'
                  : 'text-[#777487] hover:bg-[#FAF9FF] hover:text-[#252238]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: EVENTS & INVENTORY */}
      {activeTab === 'events' && (
        <div role="tabpanel" aria-label="Events & Inventory" className="space-y-6">
          <div className="flex flex-col justify-between gap-3 rounded-3xl border border-[#ECEAF2] bg-white p-4 card-shadow-soft md:flex-row md:items-center">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#A5A2B1]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by name, code, or venue..."
                  className="w-full rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] py-2.5 pl-10 pr-3 text-sm text-[#252238] placeholder-[#A5A2B1] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                />
              </div>

              <select
                aria-label="Filter admin category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] px-3.5 py-2.5 text-xs font-semibold text-[#252238] focus:border-[#8155E8] focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'sold_out', label: 'Sold Out' },
                  { id: 'past', label: 'Past' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    statusFilter === tab.id
                      ? 'bg-[#8155E8] text-white'
                      : 'border border-[#ECEAF2] bg-[#FAF9FF] text-[#777487] hover:text-[#252238]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="h-48 animate-pulse rounded-3xl border border-[#ECEAF2] bg-white" />
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-3xl border border-[#ECEAF2] bg-white p-12 text-center card-shadow-soft">
              <p className="font-display text-lg font-bold text-[#252238]">
                {events.length === 0 ? 'No events created yet' : 'No events match your admin filters'}
              </p>
              <p className="mt-1 text-sm text-[#777487]">
                {events.length === 0
                  ? 'Click "Add Event" to publish your first event.'
                  : 'Clear search or status filters to view all events.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl border border-[#ECEAF2] bg-white card-shadow-soft">
              <table className="min-w-full divide-y divide-[#ECEAF2] text-left text-sm">
                <thead className="bg-[#FAF9FF] text-xs font-bold uppercase tracking-wider text-[#777487]">
                  <tr>
                    <th className="px-4 py-3.5">Code</th>
                    <th className="px-4 py-3.5">Event</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Date &amp; Time</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Seats</th>
                    <th className="px-4 py-3.5">Add Seats</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECEAF2]">
                  {filteredEvents.map((event) => (
                    <tr
                      key={event.id}
                      data-testid={`admin-event-row-${event.id}`}
                      className="transition hover:bg-[#FAF9FF]"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#777487]">
                        {event.event_code}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#252238]">{event.name}</p>
                        <p className="text-xs text-[#777487]">{event.venue}</p>
                      </td>
                      <td className="px-4 py-3.5">{getEventStatusBadge(event)}</td>
                      <td className="px-4 py-3.5 capitalize font-medium text-[#252238]">
                        {event.category}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#777487]">
                        {new Date(event.date_time).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#252238]">
                        {formatRupees(event.ticket_price)}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#177245]">
                        {event.seats_available}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <input
                            aria-label={`Add seats for ${event.name}`}
                            type="number"
                            min={1}
                            step={1}
                            placeholder="10"
                            value={seatInputs[event.id] ?? ''}
                            onChange={(e) =>
                              setSeatInputs((prev) => ({ ...prev, [event.id]: e.target.value }))
                            }
                            className="w-16 rounded-xl border border-[#ECEAF2] bg-[#FAF9FF] px-2 py-1 text-xs text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSeats(event.id)}
                            className="rounded-full border border-[#C3EBD4] bg-[#E4F7EC] px-3 py-1 text-xs font-bold text-[#177245] hover:bg-[#D2F2DF]"
                          >
                            + Add
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            aria-label={`Edit ${event.name}`}
                            onClick={() => openEditModal(event)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-3 py-1.5 text-xs font-semibold text-[#252238] hover:border-[#8155E8] hover:text-[#8155E8]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${event.name}`}
                            onClick={() => setDeleteTarget(event)}
                            className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SEAT CAPACITY CONTROL CENTER */}
      {activeTab === 'capacity' && (
        <div role="tabpanel" aria-label="Seat Capacity" className="space-y-6">
          <div className="rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-soft space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-xl font-bold text-[#252238]">
                  Capacity Control Center
                </h2>
                <p className="text-sm text-[#777487]">
                  Events ranked by urgency so sold-out and low-inventory venues can be restocked in one click.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold">
                <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-rose-700">
                  {metrics.soldOutCount} Sold Out
                </span>
                <span className="rounded-full border border-[#FFE0C4] bg-[#FFF0E3] px-3 py-1 text-[#B85719]">
                  {metrics.lowCapacityCount} Low (&le;15)
                </span>
                <span className="rounded-full border border-[#C3EBD4] bg-[#E4F7EC] px-3 py-1 text-[#177245]">
                  {metrics.healthyCount} Healthy
                </span>
              </div>
            </div>

            {loading ? (
              <div className="h-40 animate-pulse rounded-2xl bg-[#FAF9FF]" />
            ) : metrics.sortedCapacityEvents.length === 0 ? (
              <p className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-8 text-center text-sm text-[#777487]">
                No events available to manage seat inventory.
              </p>
            ) : (
              <div className="space-y-3">
                {metrics.sortedCapacityEvents.map((ev) => {
                  const isZero = ev.seats_available === 0;
                  const isLow = ev.seats_available > 0 && ev.seats_available <= 15;
                  return (
                    <div
                      key={ev.id}
                      data-testid={`capacity-row-${ev.id}`}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#777487]">
                            {ev.event_code}
                          </span>
                          {getEventStatusBadge(ev)}
                          <span className="capitalize rounded-full bg-[#EEE7FF] px-2.5 py-0.5 text-[11px] font-bold text-[#8155E8]">
                            {ev.category}
                          </span>
                        </div>
                        <p className="truncate font-display text-base font-bold text-[#252238]">
                          {ev.name}
                        </p>
                        <p className="text-xs text-[#777487]">
                          {ev.venue} &middot; {new Date(ev.date_time).toLocaleDateString()} &middot;{' '}
                          <span
                            className={`font-bold ${
                              isZero
                                ? 'text-rose-700'
                                : isLow
                                ? 'text-[#B85719]'
                                : 'text-[#177245]'
                            }`}
                          >
                            {ev.seats_available} seats remaining
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {[10, 25, 50].map((qty) => (
                          <button
                            key={qty}
                            type="button"
                            onClick={() => handleAddSeats(ev.id, qty)}
                            className="rounded-full border border-[#DDD2FE] bg-[#EEE7FF] px-3 py-1.5 text-xs font-bold text-[#8155E8] transition hover:bg-[#E4D9FF]"
                          >
                            +{qty} Seats
                          </button>
                        ))}
                        <div className="flex items-center gap-1.5">
                          <input
                            aria-label={`Custom seats for ${ev.name}`}
                            type="number"
                            min={1}
                            step={1}
                            placeholder="Custom"
                            value={seatInputs[ev.id] ?? ''}
                            onChange={(e) =>
                              setSeatInputs((prev) => ({ ...prev, [ev.id]: e.target.value }))
                            }
                            className="w-20 rounded-xl border border-[#ECEAF2] bg-white px-2.5 py-1.5 text-xs text-[#252238] focus:border-[#8155E8] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSeats(ev.id)}
                            className="rounded-full border border-[#C3EBD4] bg-[#E4F7EC] px-3 py-1.5 text-xs font-bold text-[#177245] hover:bg-[#D2F2DF]"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ANALYTICS & SCHEDULE */}
      {activeTab === 'analytics' && (
        <div role="tabpanel" aria-label="Analytics & Schedule" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-soft space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#777487]">
                  Category Distribution
                </p>
                <BarChart3 className="h-4 w-4 text-[#8155E8]" />
              </div>
              {Object.keys(metrics.byCategory).length === 0 ? (
                <p className="text-sm text-[#777487]">No category metrics yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Object.entries(metrics.byCategory).map(([cat, count]) => {
                    const pct = Math.round((count / Math.max(1, metrics.totalEvents)) * 100);
                    return (
                      <div key={cat} className="space-y-1.5 rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-3.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="capitalize font-bold text-[#252238]">{cat}</span>
                          <span className="text-[#777487]">{count} ({pct}%)</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#ECEAF2]">
                          <div
                            className="h-full rounded-full bg-[#8155E8]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-soft">
              <p className="text-xs font-bold uppercase tracking-wider text-[#777487]">
                Catalog Snapshot
              </p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-4">
                  <p className="text-xs font-semibold text-[#777487]">Average Ticket Price</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#252238]">
                    {formatRupees(metrics.avgPrice)}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-4">
                  <p className="text-xs font-semibold text-[#777487]">Archived / Past</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#252238]">
                    {metrics.pastCount}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-[#ECEAF2] bg-white p-6 card-shadow-soft space-y-4 lg:col-span-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#777487]">
                Upcoming Event Schedule
              </p>
              <Calendar className="h-4 w-4 text-[#8155E8]" />
            </div>
            {metrics.upcomingEvents.length === 0 ? (
              <p className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-6 text-center text-sm text-[#777487]">
                No upcoming events scheduled yet. Click &ldquo;Add Event&rdquo; to publish one.
              </p>
            ) : (
              <div className="space-y-3">
                {metrics.upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#8155E8]">
                          {ev.event_code}
                        </span>
                        {getEventStatusBadge(ev)}
                      </div>
                      <p className="truncate font-display text-sm font-bold text-[#252238]">
                        {ev.name}
                      </p>
                      <p className="flex flex-wrap items-center gap-3 text-xs text-[#777487]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#8155E8]" />
                          {new Date(ev.date_time).toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#8155E8]" />
                          {ev.venue}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openEditModal(ev)}
                      className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#ECEAF2] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#252238] transition hover:border-[#8155E8] hover:text-[#8155E8] sm:self-center"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit Schedule</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {modalOpen && (
        <AdminEventModal
          initialEvent={editingEvent}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveEvent}
        />
      )}

      {/* SAFE DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#252238]/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-[#ECEAF2] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 id="delete-confirm-title" className="font-display text-lg font-bold text-[#252238]">
                  Delete Event?
                </h2>
                <p className="text-xs text-[#777487]">This action cannot be undone.</p>
              </div>
            </div>

            <p className="rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-3.5 text-sm text-[#252238]">
              Are you sure you want to delete <strong>{deleteTarget.name}</strong> (
              <span className="font-mono text-xs">{deleteTarget.event_code}</span>)?
            </p>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-[#ECEAF2] bg-[#FAF9FF] px-5 py-2 text-sm font-semibold text-[#777487] hover:text-[#252238]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-full bg-rose-600 px-5 py-2 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
