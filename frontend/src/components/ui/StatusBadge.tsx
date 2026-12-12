import { statusLabel } from '../../utils/formatters';

const colors: Record<string, string> = {
  verde: 'border-greenx/40 bg-greenx/10 text-greenx',
  galben: 'border-yellow-300/40 bg-yellow-300/10 text-amber-800',
  rosu: 'border-red-400/40 bg-red-400/10 text-red-700',
  activ: 'border-greenx/40 bg-greenx/10 text-greenx',
  inactiv: 'border-slate-500/40 bg-slate-500/10 text-slate-700',
  castigata: 'border-greenx/40 bg-greenx/10 text-greenx',
  pierduta: 'border-red-400/40 bg-red-400/10 text-red-700',
  ciorna: 'border-slate-300 bg-slate-50 text-slate-700',
  trimisa: 'border-amber-300 bg-amber-50 text-amber-800',
  acceptata: 'border-greenx/40 bg-greenx/10 text-greenx',
  respinsa: 'border-red-400/40 bg-red-400/10 text-red-700',
  programata: 'border-cyanx/40 bg-mint text-[#0B5F43]',
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${colors[status] || 'border-cyanx/30 bg-cyanx/10 text-cyanx'}`}>{statusLabel[status] || status}</span>;
}

