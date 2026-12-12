import { apiClient } from './client';
import type { EventFormInput, EventItem, EventSearchParams } from '../types';

export async function fetchUpcomingEvents(): Promise<EventItem[]> {
  const { data } = await apiClient.get<EventItem[]>('/events');
  return data;
}

export async function searchEvents(params: EventSearchParams): Promise<EventItem[]> {
  const cleanParams: Record<string, string> = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim() !== '') {
      cleanParams[key] = String(value).trim();
    }
  });
  const { data } = await apiClient.get<EventItem[]>('/events/search', { params: cleanParams });
  return data;
}

export async function createEvent(payload: EventFormInput): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>('/events', payload);
  return data;
}

export async function updateEvent(
  eventId: number,
  payload: Partial<EventFormInput>
): Promise<EventItem> {
  const { data } = await apiClient.put<EventItem>(`/events/${eventId}`, payload);
  return data;
}

export async function deleteEvent(eventId: number): Promise<void> {
  await apiClient.delete(`/events/${eventId}`);
}

export async function addEventSeats(eventId: number, seats: number): Promise<EventItem> {
  const { data } = await apiClient.post<EventItem>(`/events/${eventId}/add-seats`, { seats });
  return data;
}
