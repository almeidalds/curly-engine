import { Building, CalendarDays, ChevronRight, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORIES } from '../config/constants';
import type { MaintenanceRequest, RoomSummary } from '../types';
import { formatDate, normalize } from '../utils/format';
import { EmptyState } from '../components/ui/EmptyState';

export function RoomsPage({ requests, onSelectRequest }: { requests: MaintenanceRequest[]; onSelectRequest: (request: MaintenanceRequest) => void }) {
  const [search, setSearch] = useState('');
  const [floor, setFloor] = useState('');
  const [category, setCategory] = useState('');
  const [situation, setSituation] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const summaries = useMemo<RoomSummary[]>(() => {
    const rooms = new Map<string, MaintenanceRequest[]>();
    requests.forEach((request) => rooms.set(request.room, [...(rooms.get(request.room) ?? []), request]));
    return [...rooms.entries()].map(([room, items]) => ({
      room,
      floor: items[0].floor,
      open: items.filter((item) => item.status !== 'Concluído').length,
      inProgress: items.filter((item) => item.status === 'Em atendimento').length,
      pending: items.filter((item) => item.status === 'Pendente').length,
      completed: items.filter((item) => item.status === 'Concluído').length,
      lastMaintenance: [...items].filter((item) => item.completedAt).sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))[0]?.completedAt,
      categories: [...new Set(items.flatMap((item) => item.categories))],
    })).sort((a, b) => (a.floor ?? '').localeCompare(b.floor ?? '') || a.room.localeCompare(b.room));
  }, [requests]);
  const floorLabel = (value?: string) => value || 'Andar não informado';
  const floors = [...new Set(summaries.map((room) => floorLabel(room.floor)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const filtered = summaries.filter((room) => normalize(room.room).includes(normalize(search)) && (!floor || floorLabel(room.floor) === floor) && (!category || room.categories.includes(category)) && (!situation || (situation === 'open' ? room.open > 0 : situation === 'pending' ? room.pending > 0 : room.open === 0)));
  const groups = floors.map((currentFloor) => ({ floor: currentFloor, rooms: filtered.filter((room) => floorLabel(room.floor) === currentFloor) })).filter((group) => group.rooms.length);
  const roomRequests = requests.filter((request) => request.room === selectedRoom).sort((a, b) => b.openedAt.localeCompare(a.openedAt));

  return (
    <div className="space-y-5">
      <div><h1 className="page-title">Quartos</h1><p className="page-subtitle">Visualize a situação das manutenções por localização.</p></div>
      <div className="filter-surface grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_180px_240px_220px]">
        <div className="relative"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Localizar número do quarto" /></div>
        <select className="field" value={floor} onChange={(event) => setFloor(event.target.value)}><option value="">Todos os andares</option>{floors.map((item) => <option key={item}>{item}</option>)}</select>
        <select className="field" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Todas as categorias</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
        <select className="field" value={situation} onChange={(event) => setSituation(event.target.value)}><option value="">Todas as situações</option><option value="open">Com solicitações abertas</option><option value="pending">Com solicitações pendentes</option><option value="clear">Sem solicitações abertas</option></select>
      </div>

      {groups.length ? groups.map((group) => <section key={group.floor}><h2 className="mb-3 text-sm font-bold uppercase tracking-[0.08em] text-slate-500">{group.floor}</h2><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{group.rooms.map((room) => <RoomCard key={room.room} room={room} onClick={() => setSelectedRoom(room.room)} />)}</div></section>) : <div className="panel"><EmptyState title="Nenhum quarto encontrado" /></div>}

      {selectedRoom && <>
        <div className="fixed inset-0 z-50 bg-[#062A40]/45 backdrop-blur-[3px]" onClick={() => setSelectedRoom(null)} />
        <aside
          className="fixed left-1/2 top-1/2 z-[55] flex h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-[1040px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[10px] border border-white/50 bg-white shadow-[0_24px_70px_rgba(7,42,62,0.24)] sm:h-[calc(100vh-2rem)] sm:w-[calc(100%-2rem)] sm:max-h-[940px]"
          aria-label={`Detalhes do quarto ${selectedRoom}`}
          aria-modal="true"
          role="dialog"
        >
          <div className="flex shrink-0 items-start justify-between border-b border-[#0A5275] bg-[#073B5B] px-5 py-5 text-white sm:px-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-sky-100/75">Detalhes do quarto</span>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.025em] text-white">Quarto {selectedRoom}</h2>
              <p className="mt-0.5 text-sm text-sky-100/70">{roomRequests[0]?.floor || 'Andar não informado'}</p>
            </div>
            <button onClick={() => setSelectedRoom(null)} className="rounded-lg border border-white/15 p-2.5 text-white transition-colors hover:bg-white/10" aria-label="Fechar janela"><X size={20} /></button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-[#FBFCFD] px-5 py-5 sm:px-6 sm:py-6">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ['Abertas', roomRequests.filter((item) => item.status !== 'Concluído').length],
                ['Em atendimento', roomRequests.filter((item) => item.status === 'Em atendimento').length],
                ['Pendentes', roomRequests.filter((item) => item.status === 'Pendente').length],
              ].map(([label, value]) => <div key={String(label)} className="rounded-xl border border-[#DCE5EA] bg-white p-4"><strong className="block text-2xl text-slate-950">{value}</strong><span className="mt-1 block text-xs text-slate-500">{label}</span></div>)}
            </div>

            <h3 className="section-title mt-6">Solicitações e histórico</h3>
            <div className="mt-3 divide-y divide-[#E7EDF1] overflow-hidden rounded-xl border border-[#DCE5EA] bg-white">
              {roomRequests.map((request) => <button key={request.id} onClick={() => onSelectRequest(request)} className="group flex w-full items-center justify-between gap-3 p-4 text-left transition-colors hover:bg-[#F4F9FB]"><span className="min-w-0"><span className="block text-sm font-bold text-brand-dark">{request.protocol} · {request.category}</span><span className="mt-1 block truncate text-sm text-slate-600">{request.description}</span><span className="mt-1 block text-xs text-slate-400">{request.status} · {formatDate(request.openedAt)}</span></span><ChevronRight size={17} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" /></button>)}
            </div>

            <section className="mt-6 rounded-xl border border-[#DCE5EA] bg-white p-4">
              <h3 className="section-title">Problemas recorrentes</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">{roomRequests.length > 1 ? `Há ${roomRequests.length} registros neste quarto, concentrados em ${[...new Set(roomRequests.map((item) => item.category))].join(', ')}.` : 'Ainda não há dados suficientes para identificar recorrência.'}</p>
            </section>
          </div>
        </aside>
      </>}
    </div>
  );
}

function RoomCard({ room, onClick }: { room: RoomSummary; onClick: () => void }) {
  const situation = room.pending
    ? { dot: 'bg-[#E88518]', text: `${room.pending} pendente${room.pending > 1 ? 's' : ''}` }
    : room.inProgress
      ? { dot: 'bg-[#08799E]', text: `${room.inProgress} em atendimento` }
      : room.open
        ? { dot: 'bg-[#0793B6]', text: `${room.open} aberta${room.open > 1 ? 's' : ''}` }
        : { dot: 'bg-[#43A053]', text: 'Sem solicitações abertas' };

  return (
    <button onClick={onClick} className="group rounded-2xl border border-[#DCE5EA] bg-white p-4 text-left shadow-[0_3px_12px_rgba(15,42,61,0.04)] transition-[border-color,box-shadow] hover:border-[#B9CCD6] hover:shadow-[0_6px_16px_rgba(15,42,61,0.07)]">
      <span className="flex items-start justify-between gap-4">
        <span>
          <strong className="block text-lg tracking-[-0.025em] text-slate-950">Quarto {room.room}</strong>
          <span className="mt-0.5 block text-xs text-slate-500">{room.floor || 'Andar não informado'}</span>
        </span>
        <span className="flex items-center gap-2 pt-1 text-xs font-semibold text-slate-600"><span className={`h-2 w-2 rounded-full ${situation.dot}`} />{situation.text}</span>
      </span>

      <span className="mt-4 block truncate text-sm text-slate-600">{room.categories.join(' · ')}</span>

      <span className="mt-4 flex items-center justify-between gap-3 border-t border-[#E7EDF1] pt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1.5"><CalendarDays size={14} />Última manutenção: <strong className="font-semibold text-slate-700">{formatDate(room.lastMaintenance)}</strong></span>
        <ChevronRight size={17} className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5" />
      </span>
    </button>
  );
}
