import type { Quote, ServiceJob, Vehicle } from '../types';
import { toneFor } from './fleet';

const timeZone = 'Europe/Bucharest';
const dayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
const timeFormat = new Intl.DateTimeFormat('ro-RO', { timeZone, hour: '2-digit', minute: '2-digit' });

export const bucharestDay = (date: Date) => dayFormat.format(date);
export const reminderDate = (value: string) => value.slice(0, 10).split('-').reverse().join('.');
export const bucharestDateHeading = (date: Date) => new Intl.DateTimeFormat('ro-RO', {
  timeZone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}).format(date);

export function dashboardGreeting(date: Date) {
  const hour = Number(timeFormat.format(date).split(':')[0]);
  return hour < 12 ? 'Bună dimineața' : hour < 18 ? 'Bună ziua' : 'Bună seara';
}

// Programările vechi sunt date/ore locale, salvate fără fus orar. Respectăm ora introdusă;
// dacă API-ul trimite un offset explicit, îl convertim în ora României.
const localTimestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/;
const jobDay = (value: string) => localTimestamp.test(value) ? value.slice(0, 10) : bucharestDay(new Date(value));
export const jobTime = (value: string) => localTimestamp.test(value) ? value.slice(11, 16) : timeFormat.format(new Date(value));

export function jobsForDay(jobs: ServiceJob[], now: Date) {
  const day = bucharestDay(now);
  return jobs.filter((job) => job.status !== 'anulata' && jobDay(job.scheduled_start) === day)
    .sort((a, b) => jobTime(a.scheduled_start).localeCompare(jobTime(b.scheduled_start)));
}

export function offersInProgress(quotes: Quote[]) {
  return quotes.filter((quote) => ['ciorna', 'trimisa', 'acceptata'].includes(quote.status));
}

function reminderDays(value: string, now: Date) {
  const current = Date.parse(`${bucharestDay(now)}T00:00:00Z`);
  const due = Date.parse(`${value.slice(0, 10)}T00:00:00Z`);
  return Math.round((due - current) / 86_400_000);
}

export function fleetOverview(vehicles: Vehicle[], now: Date) {
  const cards = vehicles.map((vehicle) => ({
    vehicle,
    reminders: vehicle.reminders.filter((reminder) => !reminder.is_completed).map((reminder) => {
      const days = reminderDays(reminder.due_date, now);
      return { reminder, days, tone: toneFor(days, reminder.notify_days_before) };
    }).sort((a, b) => a.days - b.days),
  })).sort((a, b) => (a.reminders[0]?.days ?? Infinity) - (b.reminders[0]?.days ?? Infinity));
  const reminders = cards.flatMap((card) => card.reminders);
  const urgent = reminders.filter(({ tone }) => tone === 'red').length;
  const upcoming = reminders.filter(({ tone }) => tone === 'amber').length;
  return { cards, urgent, upcoming };
}
