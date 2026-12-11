import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MaintenanceRequest } from '../../types';
import { formatDate, truncate } from '../../utils/format';
import { EmptyState } from '../ui/EmptyState';
import { StatusBadge } from '../ui/StatusBadge';

type SortKey = 'protocol' | 'room' | 'category' | 'openedAt' | 'assignee' | 'status';

export function RequestTable({ requests, onSelect, compact = false }: { requests: MaintenanceRequest[]; onSelect: (request: MaintenanceRequest) => void; compact?: boolean }) {
  const [sortKey, setSortKey] = useState<SortKey>('openedAt');
  const [direction, setDirection] = useState<'asc' | 'desc'>('desc');
  const sorted = useMemo(() => [...requests].sort((a, b) => {
    const left = String(a[sortKey] ?? '');
    const right = String(b[sortKey] ?? '');
    return left.localeCompare(right, 'pt-BR') * (direction === 'asc' ? 1 : -1);
  }), [requests, sortKey, direction]);

  const sort = (key: SortKey) => {
    if (key === sortKey) setDirection((current) => current === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setDirection('asc'); }
  };
  const SortIcon = ({ column }: { column: SortKey }) => column !== sortKey ? <ArrowUpDown size={13} /> : direction === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;

  if (!requests.length) return <EmptyState />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[880px] border-collapse text-left text-sm">
        <thead className="bg-[#F6F9FA] text-[11px] uppercase tracking-[0.075em] text-slate-500">
          <tr>
            {([
              ['protocol', 'Protocolo'], ['room', 'Quarto'], ['category', 'Categoria'],
            ] as [SortKey, string][]).map(([key, label]) => (
              <th key={key} className="border-b border-slate-200 px-3 py-3 font-semibold"><button onClick={() => sort(key)} className="flex items-center gap-1.5">{label}<SortIcon column={key} /></button></th>
            ))}
            <th className="border-b border-slate-200 px-3 py-3 font-semibold">Problema</th>
            {!compact && <th className="border-b border-slate-200 px-3 py-3 font-semibold">Solicitante</th>}
            <th className="border-b border-slate-200 px-3 py-3 font-semibold"><button onClick={() => sort('openedAt')} className="flex items-center gap-1.5">Abertura <SortIcon column="openedAt" /></button></th>
            <th className="border-b border-slate-200 px-3 py-3 font-semibold"><button onClick={() => sort('assignee')} className="flex items-center gap-1.5">Responsável <SortIcon column="assignee" /></button></th>
            <th className="border-b border-slate-200 px-3 py-3 font-semibold"><button onClick={() => sort('status')} className="flex items-center gap-1.5">Status <SortIcon column="status" /></button></th>
            {!compact && <th className="border-b border-slate-200 px-3 py-3 text-center font-semibold">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {sorted.map((request) => (
            <tr key={request.id} onClick={() => onSelect(request)} className="group cursor-pointer border-b border-[#E9EEF1] bg-white transition-colors last:border-0 hover:bg-[#F3FBFD]">
              <td className="whitespace-nowrap px-3 py-3.5 font-bold text-[#075E7B] group-hover:text-[#007DA5]">{request.protocol}</td>
              <td className="px-3 py-3.5"><span className="rounded-lg bg-[#EEF3F5] px-2.5 py-1 font-bold text-slate-800">{request.room}</span></td>
              <td className="px-3 py-3 text-slate-600">{request.category}</td>
              <td className="max-w-[280px] px-3 py-3 text-slate-600" title={request.description}>{truncate(request.description, compact ? 58 : 82)}</td>
              {!compact && <td className="whitespace-nowrap px-3 py-3 text-slate-600">{request.missionaryName}</td>}
              <td className="whitespace-nowrap px-3 py-3 text-slate-500">{formatDate(request.openedAt)}</td>
              <td className="whitespace-nowrap px-3 py-3 text-slate-600">{request.assignee ?? 'Não definido'}</td>
              <td className="px-3 py-3"><StatusBadge status={request.status} /></td>
              {!compact && <td className="px-3 py-3 text-center"><button className="rounded-md p-1.5 text-slate-500 hover:bg-white" aria-label={`Abrir ${request.protocol}`}><MoreHorizontal size={18} /></button></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
