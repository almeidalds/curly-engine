import { CalendarDays, GripVertical, UserRound } from 'lucide-react';
import type { MaintenanceRequest, MaintenanceStatus } from '../../types';
import { formatDate, truncate } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

const columns: MaintenanceStatus[] = ['Novo', 'Em atendimento', 'Pendente'];
const columnAccent: Record<string, string> = { Novo: 'border-t-[#007DA5]', 'Em atendimento': 'border-t-[#006184]', Pendente: 'border-t-[#E66A1F]' };

export function KanbanBoard({ requests, readOnly, onSelect, onDropStatus }: { requests: MaintenanceRequest[]; readOnly: boolean; onSelect: (request: MaintenanceRequest) => void; onDropStatus: (request: MaintenanceRequest, status: MaintenanceStatus) => void }) {
  return (
    <div className="grid min-w-[860px] grid-cols-3 gap-4">
      {columns.map((status) => {
        const items = requests.filter((request) => request.status === status);
        return (
          <section
            key={status}
            className={`min-h-[460px] overflow-hidden rounded-[1.2rem] border border-[#DDE6EC] border-t-[3px] bg-[#F2F5F7] shadow-[0_8px_24px_rgba(15,42,61,0.04)] ${columnAccent[status]}`}
            onDragOver={(event) => { if (!readOnly) event.preventDefault(); }}
            onDrop={(event) => {
              const item = requests.find((request) => request.id === event.dataTransfer.getData('text/request-id'));
              if (item && item.status !== status) onDropStatus(item, status);
            }}
          >
            <div className="flex items-center justify-between border-b border-[#D0D3D3] bg-white px-3.5 py-3"><StatusBadge status={status} /><span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#E0E2E2] px-1.5 text-xs font-bold text-[#53575B]">{items.length}</span></div>
            <div className="space-y-3 p-3">
              {items.map((request) => (
                <article
                  key={request.id}
                  draggable={!readOnly}
                  onDragStart={(event) => event.dataTransfer.setData('text/request-id', request.id)}
                  onClick={() => onSelect(request)}
                  className="cursor-pointer rounded-2xl border border-[#DDE6EC] bg-white p-3.5 shadow-[0_1px_2px_rgba(15,42,61,0.04)] transition-[border-color,box-shadow,transform] hover:-translate-y-1 hover:border-brand/35 hover:shadow-[0_10px_20px_rgba(15,42,61,0.08)]"
                >
                  <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-brand-dark">{request.protocol}</span><GripVertical size={15} className="text-slate-400" /></div>
                  <div className="mt-2 flex items-center gap-2"><span className="rounded bg-brand-light px-1.5 py-0.5 text-sm font-bold text-brand-dark">{request.room}</span><span className="text-sm font-semibold text-slate-600">{request.category}</span></div>
                  <p className="mt-2 text-sm leading-5 text-slate-600">{truncate(request.description, 92)}</p>
                  <div className="mt-3 space-y-1 text-xs text-slate-500"><span className="flex items-center gap-1"><CalendarDays size={13} />{formatDate(request.openedAt)}</span><span className="flex items-center gap-1"><UserRound size={13} />{request.assignee ?? 'Não definido'}</span></div>
                </article>
              ))}
              {!items.length && <p className="py-10 text-center text-sm text-slate-400">Nenhuma solicitação</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
