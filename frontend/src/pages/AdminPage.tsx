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
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#8155E8]">
            <ShieldCheck className="h-4 w-4" />
            Admin Studio
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#252238]">
            Manage Events &amp; Capacity
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#8155E8] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#8155E8]/25 transition hover:bg-[#7143DF]"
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

      {/* CATEGORY MIX BAR */}
      {Object.keys(metrics.byCategory).length > 0 && (
        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-5 card-shadow-soft space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-[#777487]">
            Category Distribution
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(metrics.byCategory).map(([cat, count]) => {
              const pct = Math.round((count / Math.max(1, metrics.totalEvents)) * 100);
              return (
                <div key={cat} className="space-y-1.5 rounded-2xl border border-[#ECEAF2] bg-[#FAF9FF] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize font-bold text-[#252238]">{cat}</span>
                    <span className="text-[#777487]">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#ECEAF2]">
                    <div
                      className="h-full rounded-full bg-[#8155E8]"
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
        <div className="rounded-2xl border border-[#C3EBD4] bg-[#E4F7EC] px-4 py-3 text-sm font-medium text-[#177245]">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-3xl border border-[#ECEAF2] bg-white" />
      ) : events.length === 0 ? (
        <div className="rounded-3xl border border-[#ECEAF2] bg-white p-12 text-center card-shadow-soft">
          <p className="font-display text-lg font-bold text-[#252238]">No events created yet</p>
          <p className="mt-1 text-sm text-[#777487]">
            Click &quot;Add Event&quot; to publish your first event.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#ECEAF2] bg-white card-shadow-soft">
          <table className="min-w-full divide-y divide-[#ECEAF2] text-left text-sm">
            <thead className="bg-[#FAF9FF] text-xs font-bold uppercase tracking-wider text-[#777487]">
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
            <tbody className="divide-y divide-[#ECEAF2]">
              {events.map((event) => (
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
                  <td className="px-4 py-3.5 capitalize font-medium text-[#252238]">
                    {event.category}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#777487]">
                    {new Date(event.date_time).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 font-bold text-[#252238]">
                    ${Number(event.ticket_price).toFixed(2)}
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
                        className="w-20 rounded-xl border border-[#ECEAF2] bg-[#FAF9FF] px-2.5 py-1 text-xs text-[#252238] focus:border-[#8155E8] focus:bg-white focus:outline-none"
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
                        onClick={() => handleDelete(event)}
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
