import { statusLabel } from '../../utils/formatters';

const colors: Record<string, string> = {
  verde: 'border-greenx/40 bg-greenx/10 text-greenx',
  galben: 'border-yellow-300/40 bg-yellow-300/10 text-yellow-200',
  rosu: 'border-red-400/40 bg-red-400/10 text-red-200',
  activ: 'border-greenx/40 bg-greenx/10 text-greenx',
  inactiv: 'border-slate-500/40 bg-slate-500/10 text-slate-300',
  castigata: 'border-greenx/40 bg-greenx/10 text-greenx',
  pierduta: 'border-red-400/40 bg-red-400/10 text-red-200',
};

export default function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${colors[status] || 'border-cyanx/30 bg-cyanx/10 text-cyanx'}`}>{statusLabel[status] || status}</span>;
}

