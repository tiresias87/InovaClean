import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Clock3, Plus, UserPlus, Users, X } from 'lucide-react';
import { api } from '../api/client';
import { create } from '../api/resources';
import StatusBadge from '../components/ui/StatusBadge';
import { loadUser } from '../store/authStore';
import type { ServiceAssignmentRequest, ServiceJob, User } from '../types';

type PlanningClient = { id: number; company_name: string };

const dayNames = ['Luni', 'Marti', 'Miercuri', 'Joi', 'Vineri', 'Sambata', 'Duminica'];

function mondayOf(date: Date) {
  const copy = new Date(date);
  const day = copy.getDay() || 7;
  copy.setDate(copy.getDate() - day + 1);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function sameDay(value: string, day: Date) {
  const date = new Date(value);
  return date.getFullYear() === day.getFullYear() && date.getMonth() === day.getMonth() && date.getDate() === day.getDate();
}

function interval(job: ServiceJob) {
  return `${new Date(job.scheduled_start).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })} - ${new Date(job.scheduled_end).toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}`;
}

export default function ServicesCalendarPage() {
  const user = loadUser()!;
  const canManage = user.role === 'admin' || user.role === 'manager';
  const isEmployee = user.role === 'employee';
  const [jobs, setJobs] = useState<ServiceJob[]>([]);
  const [availableJobs, setAvailableJobs] = useState<ServiceJob[]>([]);
  const [requests, setRequests] = useState<ServiceAssignmentRequest[]>([]);
  const [clients, setClients] = useState<PlanningClient[]>([]);
  const [selectedJob, setSelectedJob] = useState<ServiceJob | null>(null);
  const [employees, setEmployees] = useState<User[]>([]);
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [reason, setReason] = useState('');
  const [requestJobId, setRequestJobId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ client_id: '', title: '', service_type: 'curatenie_generala', scheduled_start: '', scheduled_end: '' });

  async function load() {
    setError('');
    try {
      setJobs(await api<ServiceJob[]>('/services'));
      setRequests(await api<ServiceAssignmentRequest[]>('/services/requests'));
      if (canManage) setClients(await api<PlanningClient[]>('/services/planning-clients'));
      if (isEmployee) setAvailableJobs(await api<ServiceJob[]>('/services/available'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Calendar indisponibil');
    }
  }

  useEffect(() => { load(); }, []);

  async function selectJob(job: ServiceJob) {
    setSelectedJob(job);
    if (canManage) setEmployees(await api<User[]>(`/services/${job.id}/available-employees`));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await create('/services', { ...form, client_id: Number(form.client_id) });
    setForm({ client_id: '', title: '', service_type: 'curatenie_generala', scheduled_start: '', scheduled_end: '' });
    load();
  }

  async function assign(employeeId: number) {
    if (!selectedJob) return;
    try {
      await api(`/services/${selectedJob.id}/assignments`, { method: 'POST', body: JSON.stringify({ employee_id: employeeId }) });
      await load();
      setSelectedJob(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Asignarea nu a putut fi salvata');
    }
  }

  async function unassign(jobId: number, employeeId: number) {
    await api(`/services/${jobId}/assignments/${employeeId}`, { method: 'DELETE' });
    load();
  }

  async function requestAssignment() {
    if (!requestJobId || !reason.trim()) return setError('Motivul solicitarii este obligatoriu.');
    await api(`/services/${requestJobId}/requests`, { method: 'POST', body: JSON.stringify({ reason }) });
    setReason('');
    setRequestJobId(null);
    load();
  }

  async function review(requestId: number, status: 'approved' | 'rejected') {
    try {
      await api(`/services/requests/${requestId}`, { method: 'PUT', body: JSON.stringify({ status }) });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Solicitarea nu a putut fi procesata');
    }
  }

  const days = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);
  const pendingRequests = requests.filter((request) => request.status === 'pending');

  return (
    <div className="grid gap-4">
      {error && <div className="card border-red-400/40 p-3 text-sm text-red-200">{error}</div>}

      <section className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <h2 className="flex items-center gap-2 font-semibold"><CalendarDays size={18} /> Calendar operational</h2>
          <p className="mt-1 text-xs text-slate-400">{isEmployee ? 'Lucrarile tale si oportunitati de asignare' : 'Planificare lucrari si disponibilitate angajati'}</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-ghost" title="Saptamana precedenta" onClick={() => setWeekStart(addDays(weekStart, -7))}><ChevronLeft size={16} /></button>
          <span className="text-sm">{weekStart.toLocaleDateString('ro-RO')} - {addDays(weekStart, 6).toLocaleDateString('ro-RO')}</span>
          <button className="btn-ghost" title="Saptamana urmatoare" onClick={() => setWeekStart(addDays(weekStart, 7))}><ChevronRight size={16} /></button>
        </div>
      </section>

      <section className="grid min-w-0 grid-cols-1 gap-2 lg:grid-cols-7">
        {days.map((day, index) => <div className="card min-h-44 p-3" key={day.toISOString()}>
          <div className="mb-3 border-b border-line pb-2 text-xs text-slate-400"><b className="block text-slate-100">{dayNames[index]}</b>{day.toLocaleDateString('ro-RO')}</div>
          <div className="grid gap-2">{jobs.filter((job) => sameDay(job.scheduled_start, day)).map((job) => <JobCard key={job.id} job={job} canManage={canManage} onSelect={() => selectJob(job)} onUnassign={unassign} />)}</div>
        </div>)}
      </section>

      {canManage && <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <form onSubmit={submit} className="card grid content-start gap-2 p-4">
          <h3 className="mb-1 flex items-center gap-2 font-semibold"><Plus size={16} /> Lucrare noua</h3>
          <select className="input" required value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}><option value="">Client</option>{clients.map((client) => <option key={client.id} value={client.id}>{client.company_name}</option>)}</select>
          <input className="input" required placeholder="Titlu serviciu" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" type="datetime-local" required value={form.scheduled_start} onChange={(e) => setForm({ ...form, scheduled_start: e.target.value })} />
          <input className="input" type="datetime-local" required value={form.scheduled_end} onChange={(e) => setForm({ ...form, scheduled_end: e.target.value })} />
          <button className="btn-primary">Planifica serviciu</button>
        </form>

        <section className="card p-4">
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><UserPlus size={16} /> Asignare angajati</h3>
          {!selectedJob && <p className="text-sm text-slate-400">Selecteaza o lucrare din calendar pentru a vedea angajatii disponibili.</p>}
          {selectedJob && <div>
            <div className="mb-3 rounded-lg bg-white/[.04] p-3"><b>{selectedJob.title}</b><div className="text-xs text-slate-400">{interval(selectedJob)}</div></div>
            <div className="grid gap-2 sm:grid-cols-2">{employees.map((employee) => <button className="btn-ghost justify-between" key={employee.id} onClick={() => assign(employee.id)}><span>{employee.full_name}</span><Plus size={15} /></button>)}</div>
            {!employees.length && <div className="text-sm text-yellow-200">Nu exista angajati disponibili in acest interval.</div>}
          </div>}
        </section>
      </div>}

      {canManage && <section className="card p-4">
        <h3 className="mb-3 flex items-center gap-2 font-semibold"><Users size={16} /> Cereri de asignare in asteptare</h3>
        <div className="grid gap-2">{pendingRequests.map((request) => <div className="grid gap-2 rounded-lg bg-white/[.04] p-3 sm:grid-cols-[1fr_auto]" key={request.id}><div><b>{request.employee.full_name}</b><div className="text-sm text-slate-300">Lucrare #{request.service_job_id}: {request.reason}</div></div><div className="flex gap-2"><button className="btn-ghost text-greenx" onClick={() => review(request.id, 'approved')}><Check size={15} /> Aproba</button><button className="btn-ghost text-red-200" onClick={() => review(request.id, 'rejected')}><X size={15} /> Respinge</button></div></div>)}</div>
        {!pendingRequests.length && <div className="text-sm text-slate-400">Nu exista cereri in asteptare.</div>}
      </section>}

      {isEmployee && <section className="card p-4">
        <h3 className="mb-3 flex items-center gap-2 font-semibold"><UserPlus size={16} /> Lucrari disponibile pentru solicitare</h3>
        <div className="grid gap-2 md:grid-cols-2">{availableJobs.map((job) => <div className="rounded-lg bg-white/[.04] p-3" key={job.id}><b>{job.title}</b><div className="mb-2 text-xs text-slate-400">{new Date(job.scheduled_start).toLocaleString('ro-RO')} · {interval(job)}</div><button className="btn-ghost" onClick={() => setRequestJobId(job.id)}>Solicita asignare</button>{requestJobId === job.id && <div className="mt-2 grid gap-2"><textarea className="input" placeholder="Motivul solicitarii" value={reason} onChange={(e) => setReason(e.target.value)} /><button className="btn-primary" onClick={requestAssignment}>Trimite solicitarea</button></div>}</div>)}</div>
      </section>}

      {isEmployee && <section className="card p-4">
        <h3 className="mb-3 font-semibold">Solicitarile mele</h3>
        <div className="grid gap-2">{requests.map((request) => <div className="flex items-center justify-between rounded-lg bg-white/[.04] p-3 text-sm" key={request.id}><span>Lucrare #{request.service_job_id}: {request.reason}</span><StatusBadge status={request.status} /></div>)}</div>
      </section>}
    </div>
  );
}

function JobCard({ job, canManage, onSelect, onUnassign }: { job: ServiceJob; canManage: boolean; onSelect: () => void; onUnassign: (jobId: number, employeeId: number) => void }) {
  return <article className="rounded-lg border border-cyanx/20 bg-cyanx/10 p-2 text-xs">
    <button className="w-full text-left" onClick={onSelect}>
      <b className="block text-slate-100">{job.title}</b>
      <span className="mt-1 flex items-center gap-1 text-cyanx"><Clock3 size={12} /> {interval(job)}</span>
    </button>
    <div className="mt-2 grid gap-1">{job.employee_assignments.map((assignment) => <div className="flex items-center justify-between gap-1 text-slate-300" key={assignment.id}><span className="truncate">{assignment.employee.full_name}</span>{canManage && <button className="text-red-200" title="Elimina asignarea" onClick={() => onUnassign(job.id, assignment.employee_id)}><X size={12} /></button>}</div>)}</div>
    {!job.employee_assignments.length && <span className="mt-2 block text-yellow-200">Fara angajati asignati</span>}
  </article>;
}

