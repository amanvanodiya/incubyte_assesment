import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Calendar, Pencil, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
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

export default function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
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
    const upcomingCount = events.filter((e) => new Date(e.date_time).getTime() > now).length;
    const totalSeats = events.reduce((acc, e) => acc + e.seats_available, 0);
    const soldOutCount = events.filter((e) => e.seats_available === 0).length;

    const byCategory = events.reduce<Record<string, number>>((acc, ev) => {
      const key = ev.category.toLowerCase();
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});

    return {
      totalEvents: events.length,
      upcomingCount,
      totalSeats,
      soldOutCount,
      byCategory,
    };
  }, [events]);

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

  const handleDelete = async (event: EventItem) => {
    setError(null);
    setNotice(null);
    try {
      await deleteEvent(event.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== event.id));
      setNotice(`Deleted event "${event.name}".`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete event'));
    }
  };

  const handleAddSeats = async (eventId: number) => {
    setError(null);
    setNotice(null);
    const amount = Number(seatInputs[eventId] || 10);
    if (!Number.isInteger(amount) || amount < 1) {
      setError('Seats to add must be a whole number of at least 1');
      return;
    }

    try {
      const updated = await addEventSeats(eventId, amount);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? updated : ev)));
      setSeatInputs((prev) => ({ ...prev, [eventId]: '' }));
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

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C4FF4D]">
            <ShieldCheck className="h-4 w-4" />
            Admin Studio
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-white">
            Manage Events &amp; Capacity
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#C4FF4D] px-5 py-2.5 text-sm font-bold text-[#08080D] shadow-lg shadow-[#C4FF4D]/15 transition hover:brightness-95"
        >
          <Plus className="h-4 w-4" />
          <span>Add Event</span>
        </button>
      </div>

      {/* REAL-DATA OVERVIEW ANALYTICS */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Events</span>
            <BarChart3 className="h-4 w-4 text-purple-400" />
          </div>
          <p data-testid="admin-kpi-total-events" className="mt-2 font-display text-3xl font-bold text-white">
            {metrics.totalEvents}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Upcoming</span>
            <Calendar className="h-4 w-4 text-[#C4FF4D]" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[#C4FF4D]">
            {metrics.upcomingCount}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Available Seats</span>
            <Users className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-300">
            {metrics.totalSeats}
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-5">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Sold Out</span>
            <ShieldCheck className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-rose-300">
            {metrics.soldOutCount}
          </p>
        </div>
      </div>

      {/* CATEGORY MIX BAR */}
      {Object.keys(metrics.byCategory).length > 0 && (
        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Category Distribution
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(metrics.byCategory).map(([cat, count]) => {
              const pct = Math.round((count / Math.max(1, metrics.totalEvents)) * 100);
              return (
                <div key={cat} className="space-y-1.5 rounded-2xl bg-[#08080D] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize font-semibold text-white">{cat}</span>
                    <span className="text-zinc-400">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#C4FF4D]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {notice && (
        <div className="rounded-2xl border border-[#C4FF4D]/40 bg-[#C4FF4D]/10 px-4 py-3 text-sm text-[#C4FF4D]">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl border border-white/10 bg-[#11111A]" />
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-[#11111A] p-12 text-center">
          <p className="font-display text-lg font-bold text-white">No events created yet</p>
          <p className="mt-1 text-sm text-zinc-400">
            Click &quot;Add Event&quot; to publish your first event.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#11111A]">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm">
            <thead className="bg-[#08080D]/80 text-xs uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Event</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Seats</th>
                <th className="px-4 py-3.5">Add Seats</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {events.map((event) => (
                <tr
                  key={event.id}
                  data-testid={`admin-event-row-${event.id}`}
                  className="transition hover:bg-white/[0.03]"
                >
                  <td className="px-4 py-3.5 font-mono text-xs text-zinc-300">
                    {event.event_code}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-white">{event.name}</p>
                    <p className="text-xs text-zinc-400">{event.venue}</p>
                  </td>
                  <td className="px-4 py-3.5 capitalize text-zinc-300">{event.category}</td>
                  <td className="px-4 py-3.5 text-xs text-zinc-300">
                    {new Date(event.date_time).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-white">
                    ${Number(event.ticket_price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#C4FF4D]">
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
                        className="w-20 rounded-xl border border-white/10 bg-[#08080D] px-2.5 py-1 text-xs text-white focus:border-[#C4FF4D] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSeats(event.id)}
                        className="rounded-full border border-[#C4FF4D]/40 bg-[#C4FF4D]/15 px-3 py-1 text-xs font-bold text-[#C4FF4D] hover:bg-[#C4FF4D]/25"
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
                        className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${event.name}`}
                        onClick={() => handleDelete(event)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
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

      {modalOpen && (
        <AdminEventModal
          initialEvent={editingEvent}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveEvent}
        />
      )}
    </div>
  );
}
