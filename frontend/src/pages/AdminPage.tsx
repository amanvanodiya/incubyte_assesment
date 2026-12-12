import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, ShieldCheck, Trash2 } from 'lucide-react';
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
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-400">
            <ShieldCheck className="h-4 w-4" />
            Admin Control Panel
          </span>
          <h1 className="text-2xl font-bold text-white">Manage Events &amp; Capacity</h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          <span>Add Event</span>
        </button>
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {notice}
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/50" />
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center">
          <p className="text-lg font-semibold text-white">No events created yet</p>
          <p className="mt-1 text-sm text-slate-400">Click &quot;Add Event&quot; to publish your first event.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
            <thead className="bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Add Seats</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {events.map((event) => (
                <tr key={event.id} data-testid={`admin-event-row-${event.id}`} className="hover:bg-slate-800/30">
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">{event.event_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-white">{event.name}</p>
                    <p className="text-xs text-slate-400">{event.venue}</p>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-300">{event.category}</td>
                  <td className="px-4 py-3 text-xs text-slate-300">
                    {new Date(event.date_time).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-white">
                    ${Number(event.ticket_price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-300">
                    {event.seats_available}
                  </td>
                  <td className="px-4 py-3">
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
                        className="w-20 rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white focus:border-indigo-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddSeats(event.id)}
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        + Add
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${event.name}`}
                        onClick={() => openEditModal(event)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${event.name}`}
                        onClick={() => handleDelete(event)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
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
