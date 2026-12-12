import { apiClient } from './client';
import type { BookingItem } from '../types';

export async function bookTickets(eventId: number, tickets: number): Promise<BookingItem> {
  const { data } = await apiClient.post<BookingItem>(`/events/${eventId}/book`, { tickets });
  return data;
}

export async function fetchMyBookings(): Promise<BookingItem[]> {
  const { data } = await apiClient.get<BookingItem[]>('/bookings/me');
  return data;
}

export async function cancelBooking(bookingId: number): Promise<BookingItem> {
  const { data } = await apiClient.post<BookingItem>(`/bookings/${bookingId}/cancel`);
  return data;
}
