import { describe, expect, it } from 'vitest';
import type { Quote, ServiceJob, Vehicle, VehicleReminder } from '../types';
import { bucharestDay, dashboardGreeting, fleetOverview, jobsForDay, jobTime, offersInProgress, reminderDate } from './dashboard';
import { parseHash, routeToHash } from '../nav';

const now = new Date('2026-12-20T22:30:00Z'); // 21 decembrie, ora 00:30 în România.

const job = (id: number, start: string, status = 'planificata'): ServiceJob => ({
  id, client_id: 1, title: 'Curățenie', scheduled_start: start, scheduled_end: start, status, employee_assignments: [],
});
const reminder = (id: number, date: string, completed = false): VehicleReminder => ({
  id, vehicle_id: 1, type: 'itp', due_date: date, notify_days_before: 30, is_completed: completed,
});
const vehicle = (id: number, reminders: VehicleReminder[]): Vehicle => ({ id, name: 'Mașină', license_plate: 'SV 01 ABC', current_km: 0, status: 'activ', reminders });

function quote(status: Quote['status']): Quote {
  return { id: 1, client_id: 1, title: 'Ofertă', status, offer_without_vat: 100, total_client: 100, internal_cost: 40, net_profit: 60, real_net_margin: 0.6, margin_status: 'verde', input_data: {}, result_data: {}, created_at: '', updated_at: '' };
}

describe('Panou principal', () => {
  it('folosește data și ora din România și păstrează programările vechi fără offset', () => {
    expect(bucharestDay(now)).toBe('2026-12-21');
    expect(dashboardGreeting(now)).toBe('Bună dimineața');
    expect(jobTime('2026-12-21T08:30:00')).toBe('08:30');
    expect(jobTime('2026-07-01T06:00:00Z')).toBe('09:00');
    expect(jobsForDay([
      job(1, '2026-12-21T10:00:00'), job(2, '2026-12-20T23:00:00Z'),
      job(3, '2026-12-20T21:59:00Z'), job(4, '2026-12-21T09:00:00', 'anulata'),
    ], now).map(({ id }) => id)).toEqual([2, 1]);
  });

  it('afișează numai ofertele aflate încă în lucru', () => {
    expect(offersInProgress(['ciorna', 'trimisa', 'acceptata', 'respinsa', 'programata'].map((status) => quote(status as Quote['status'])))
      .map(({ status }) => status)).toEqual(['ciorna', 'trimisa', 'acceptata']);
  });

  it('ordonează termenele, numără alertele și ignoră termenele închise', () => {
    const result = fleetOverview([
      vehicle(1, [reminder(1, '2027-01-02')]),
      vehicle(2, [reminder(2, '2026-12-20'), reminder(3, '2026-12-28'), reminder(4, '2026-11-01', true)]),
      vehicle(3, []),
    ], now);
    expect(result.urgent).toBe(2);
    expect(result.upcoming).toBe(1);
    expect(result.cards.map(({ vehicle }) => vehicle.id)).toEqual([2, 1, 3]);
    expect(result.cards[0].reminders.map(({ days }) => days)).toEqual([-1, 7]);
    expect(reminderDate('2026-12-21')).toBe('21.12.2026');
  });

  it('permite navigarea directă către formularul de lucrare și păstrează linkurile existente', () => {
    expect(parseHash(routeToHash({ page: 'services', sub: 'nou' }))).toEqual({ page: 'services', sub: 'nou' });
    expect(parseHash('#/offers/12/document')).toEqual({ page: 'offers', id: 12, sub: 'document' });
  });
});
