import { Filter, LayoutGrid, List, RefreshCw, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ASSIGNEES, CATEGORIES, PAGE_SIZE } from '../config/constants';
import type { MaintenanceRequest, MaintenanceStatus, RequestFilters } from '../types';
import { matchesSearch } from '../utils/format';
import { KanbanBoard } from '../components/maintenance/KanbanBoard';
import { RequestCards } from '../components/maintenance/RequestCards';
import { RequestTable } from '../components/maintenance/RequestTable';
import { StatusActionModal } from '../components/maintenance/StatusActionModal';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';

const emptyFilters: RequestFilters = { search: '', status: 'Todas', category: '', room: '', assignee: '', startDate: '', endDate: '' };
const statusTabs: Array<'Todas' | Exclude<MaintenanceStatus, 'Concluído'>> = ['Todas', 'Novo', 'Em atendimento', 'Pendente'];

export function RequestsPage({ requests, preset, saving, onSelect, onRefresh, onTransition }: { requests: MaintenanceRequest[]; preset?: { status?: MaintenanceStatus | 'Todas'; category?: string; room?: string; search?: string }; saving: boolean; onSelect: (request: MaintenanceRequest) => void; onRefresh: () => void; onTransition: (id: string, status: MaintenanceStatus, payload?: object) => Promise<unknown> }) {
  const [filters, setFilters] = useState<RequestFilters>(emptyFilters);
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [advanced, setAdvanced] = useState(false);
  const [page, setPage] = useState(1);
  const [dropAction, setDropAction] = useState<{ request: MaintenanceRequest; status: MaintenanceStatus } | null>(null);

  useEffect(() => {
    if (preset) setFilters({ ...emptyFilters, status: preset.status ?? 'Todas', category: preset.category ?? '', room: preset.room ?? '', search: preset.search ?? '' });
  }, [preset]);

  const openRequests = requests.filter((request) => request.status !== 'Concluído');
  const filtered = useMemo(() => requests.filter((request) => {
    if (filters.status === 'Todas' && request.status === 'Concluído') return false;
    if (filters.status !== 'Todas' && request.status !== filters.status) return false;
    if (!matchesSearch(request, filters.search)) return false;
    if (filters.category && request.category !== filters.category) return false;
    if (filters.room && request.room !== filters.room) return false;
    if (filters.assignee && request.assignee !== filters.assignee) return false;
    if (filters.startDate && request.openedAt.slice(0, 10) < filters.startDate) return false;
    if (filters.endDate && request.openedAt.slice(0, 10) > filters.endDate) return false;
    return true;
  }), [requests, filters]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const rooms = [...new Set(requests.map((request) => request.room))].sort();
  useEffect(() => setPage(1), [filters]);

  const handleDrop = (request: MaintenanceRequest, status: MaintenanceStatus) => {
    const allowed =
      (request.status === 'Novo' && status === 'Em atendimento') ||
      (request.status === 'Em atendimento' && status === 'Pendente') ||
      (request.status === 'Pendente' && status === 'Em atendimento');
    if (allowed) setDropAction({ request, status });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div><h1 className="page-title">Solicitações</h1><p className="page-subtitle">Gerencie os atendimentos em aberto e acompanhe cada etapa do serviço.</p></div><Button icon={<RefreshCw size={16} />} onClick={onRefresh}>Atualizar dados</Button></div>

      <div className="filter-surface">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex max-w-full overflow-x-auto rounded-lg bg-[#E0E2E2] p-1">
            {statusTabs.map((status) => {
              const amount = status === 'Todas' ? openRequests.length : openRequests.filter((request) => request.status === status).length;
              return <button key={status} onClick={() => setFilters((current) => ({ ...current, status }))} className={`flex min-h-9 items-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition-colors ${filters.status === status ? 'bg-white text-[#003057] shadow-[0_1px_3px_rgba(0,48,87,0.1)]' : 'text-[#676B6E] hover:bg-white/60 hover:text-[#003057]'}`}>{status === 'Novo' ? 'Novas' : status}<span className={`rounded-full px-1.5 py-0.5 text-xs ${filters.status === status ? 'bg-[#B0EEFC] text-[#005175]' : 'bg-white text-[#676B6E]'}`}>{amount}</span></button>;
            })}
          </div>
          <div className="relative min-w-[220px] flex-1"><Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} className="field pl-9" placeholder="Buscar protocolo, quarto, missionário, categoria…" /></div>
          <Button icon={<Filter size={16} />} onClick={() => setAdvanced((current) => !current)} className={advanced ? 'border-brand text-brand-dark' : ''}>Filtros</Button>
          <div className="flex rounded-lg border border-[#D0D3D3] bg-white p-1"><button onClick={() => setView('table')} className={`rounded-md p-1.5 transition-colors ${view === 'table' ? 'bg-[#B0EEFC] text-[#005175]' : 'text-[#676B6E] hover:bg-[#EFEFE7]'}`} aria-label="Visualização em tabela"><List size={18} /></button><button onClick={() => setView('kanban')} className={`rounded-md p-1.5 transition-colors ${view === 'kanban' ? 'bg-[#B0EEFC] text-[#005175]' : 'text-[#676B6E] hover:bg-[#EFEFE7]'}`} aria-label="Visualização em Kanban"><LayoutGrid size={18} /></button></div>
        </div>

        {advanced && <div className="mt-3 grid gap-3 border-t border-slate-200 pt-3 sm:grid-cols-2 lg:grid-cols-6">
          <FilterSelect label="Categoria" value={filters.category} onChange={(value) => setFilters((current) => ({ ...current, category: value }))} options={[...CATEGORIES]} />
          <FilterSelect label="Quarto" value={filters.room} onChange={(value) => setFilters((current) => ({ ...current, room: value }))} options={rooms} />
          <FilterSelect label="Responsável" value={filters.assignee} onChange={(value) => setFilters((current) => ({ ...current, assignee: value }))} options={ASSIGNEES} />
          <label className="text-xs font-semibold text-slate-500">Data inicial<input type="date" className="field mt-1" value={filters.startDate} onChange={(event) => setFilters((current) => ({ ...current, startDate: event.target.value }))} /></label>
          <label className="text-xs font-semibold text-slate-500">Data final<input type="date" className="field mt-1" value={filters.endDate} onChange={(event) => setFilters((current) => ({ ...current, endDate: event.target.value }))} /></label>
          <Button variant="ghost" icon={<X size={15} />} onClick={() => setFilters(emptyFilters)} className="self-end">Limpar filtros</Button>
        </div>}
      </div>

      {view === 'table' ? (
        <section className="panel overflow-hidden">
          <div className="hidden md:block"><RequestTable requests={paged} onSelect={onSelect} /></div>
          <div className="p-3 md:hidden">{paged.length ? <RequestCards requests={paged} onSelect={onSelect} /> : <EmptyState />}</div>
          <div className="border-t border-slate-200 px-4 py-3"><Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onChange={setPage} /></div>
        </section>
      ) : <div className="overflow-x-auto pb-2"><KanbanBoard requests={filtered.filter((request) => request.status !== 'Concluído')} onSelect={onSelect} onDropStatus={handleDrop} /></div>}

      {dropAction && <StatusActionModal request={dropAction.request} targetStatus={dropAction.status} open saving={saving} onClose={() => setDropAction(null)} onConfirm={(payload) => onTransition(dropAction.request.id, dropAction.status, payload)} />}
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (value: string) => void }) {
  return <label className="text-xs font-semibold text-slate-500">{label}<select className="field mt-1" value={value} onChange={(event) => onChange(event.target.value)}><option value="">Todos</option>{options.map((option) => <option key={option}>{option}</option>)}</select></label>;
}
