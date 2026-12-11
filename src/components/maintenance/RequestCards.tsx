import { CalendarDays, UserRound } from 'lucide-react';
import type { MaintenanceRequest } from '../../types';
import { formatDate, truncate } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

export function RequestCards({ requests, onSelect }: { requests: MaintenanceRequest[]; onSelect: (request: MaintenanceRequest) => void }) {
  const accent = { Novo: 'border-l-[#007DA5]', 'Em atendimento': 'border-l-[#006184]', Pendente: 'border-l-[#E66A1F]', Concluído: 'border-l-[#318D43]' } as const;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {requests.map((request) => (
        <button key={request.id} onClick={() => onSelect(request)} className={`rounded-2xl border border-[#DDE6EC] border-l-[3px] bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,42,61,0.03)] transition-[border-color,box-shadow,transform] hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_10px_24px_rgba(15,42,61,0.08)] ${accent[request.status]}`}>
          <div className="flex items-start justify-between gap-3"><span className="text-sm font-bold text-brand-dark">{request.protocol}</span><StatusBadge status={request.status} /></div>
          <div className="mt-3 flex items-center gap-2"><span className="rounded-lg bg-[#E9F7FA] px-2.5 py-1 text-base font-bold text-[#075E7B]">{request.room}</span><span className="text-sm font-medium text-slate-600">{request.category}</span></div>
          <p className="mt-2 text-sm leading-5 text-slate-600">{truncate(request.description, 110)}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1"><CalendarDays size={13} />{formatDate(request.openedAt)}</span>
            <span className="flex items-center gap-1"><UserRound size={13} />{request.assignee ?? 'Não definido'}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
