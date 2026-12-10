import { BedDouble, ChevronRight, Search, X } from 'lucide-react';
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
      categories: [...new Set(items.map((item) => item.category))],
    })).sort((a, b) => (a.floor ?? '').localeCompare(b.floor ?? '') || a.room.localeCompare(b.room));
  }, [requests]);
  const floors = [...new Set(summaries.map((room) => room.floor).filter(Boolean))] as string[];
  const filtered = summaries.filter((room) => normalize(room.room).includes(normalize(search)) && (!floor || room.floor === floor) && (!category || room.categories.includes(category)) && (!situation || (situation === 'open' ? room.open > 0 : situation === 'pending' ? room.pending > 0 : room.open === 0)));
  const groups = floors.map((currentFloor) => ({ floor: currentFloor, rooms: filtered.filter((room) => room.floor === currentFloor) })).filter((group) => group.rooms.length);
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

      {groups.length ? groups.map((group) => <section key={group.floor}><div className="mb-3 flex items-center gap-2"><h2 className="text-base font-bold text-slate-800">{group.floor}</h2><span className="text-sm text-slate-400">{group.rooms.length} quartos nos dados de demonstração</span></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{group.rooms.map((room) => <RoomCard key={room.room} room={room} onClick={() => setSelectedRoom(room.room)} />)}</div></section>) : <div className="panel"><EmptyState title="Nenhum quarto encontrado" /></div>}

      {selectedRoom && <><div className="fixed inset-0 z-50 bg-slate-950/30" onClick={() => setSelectedRoom(null)} /><aside className="fixed inset-y-0 right-0 z-[55] flex w-full flex-col bg-white shadow-panel md:w-[560px]"><div className="flex items-start justify-between border-b border-slate-200 px-5 py-4"><div><span className="text-xs font-bold uppercase tracking-wide text-brand">Detalhes do quarto</span><h2 className="mt-1 text-2xl font-bold text-slate-900">Quarto {selectedRoom}</h2><p className="text-sm text-slate-500">{roomRequests[0]?.floor}</p></div><button onClick={() => setSelectedRoom(null)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button></div><div className="flex-1 overflow-y-auto p-5"><div className="grid grid-cols-3 gap-3">{[['Abertas', roomRequests.filter((item) => item.status !== 'Concluído').length], ['Em atendimento', roomRequests.filter((item) => item.status === 'Em atendimento').length], ['Pendentes', roomRequests.filter((item) => item.status === 'Pendente').length]].map(([label, value]) => <div key={String(label)} className="rounded-md border border-slate-200 p-3"><strong className="block text-2xl text-slate-900">{value}</strong><span className="text-xs text-slate-500">{label}</span></div>)}</div><h3 className="section-title mt-6">Solicitações e histórico</h3><div className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">{roomRequests.map((request) => <button key={request.id} onClick={() => onSelectRequest(request)} className="flex w-full items-center justify-between gap-3 p-3 text-left hover:bg-slate-50"><span className="min-w-0"><span className="block text-sm font-bold text-brand-dark">{request.protocol} · {request.category}</span><span className="mt-1 block truncate text-sm text-slate-600">{request.description}</span><span className="mt-1 block text-xs text-slate-400">{request.status} · {formatDate(request.openedAt)}</span></span><ChevronRight size={17} className="shrink-0 text-slate-400" /></button>)}</div><h3 className="section-title mt-6">Problemas recorrentes</h3><p className="mt-2 text-sm text-slate-600">{roomRequests.length > 1 ? `Há ${roomRequests.length} registros neste quarto, concentrados em ${[...new Set(roomRequests.map((item) => item.category))].join(', ')}.` : 'Ainda não há dados suficientes para identificar recorrência.'}</p></div></aside></>}
    </div>
  );
}

function RoomCard({ room, onClick }: { room: RoomSummary; onClick: () => void }) {
  const tone = room.pending ? 'border-l-[#E66A1F]' : room.inProgress ? 'border-l-[#006184]' : room.open ? 'border-l-[#007DA5]' : 'border-l-[#318D43]';
  return <button onClick={onClick} className={`rounded-xl border border-[#D0D3D3] border-l-4 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,48,87,0.04)] transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-[#006184]/40 hover:shadow-[0_7px_18px_rgba(0,48,87,0.08)] ${tone}`}><div className="flex items-start justify-between"><span className="flex items-center gap-3"><span className="rounded-lg border border-[#D0D3D3] bg-[#EFEFE7] p-2.5 text-[#005175]"><BedDouble size={20} /></span><span><strong className="block text-lg tracking-[-0.02em] text-black">{room.room}</strong><span className="text-xs text-[#676B6E]">{room.floor}</span></span></span><ChevronRight size={18} className="text-[#878A8C]" /></div><div className="mt-4 grid grid-cols-4 gap-2 rounded-lg bg-[#EFEFE7] px-2 py-3 text-center"><RoomCount label="Abertas" value={room.open} /><RoomCount label="Em curso" value={room.inProgress} /><RoomCount label="Pendentes" value={room.pending} /><RoomCount label="Concl." value={room.completed} /></div><div className="mt-3 border-t border-[#E0E2E2] pt-3 text-xs text-[#676B6E]"><p className="truncate">{room.categories.join(' · ')}</p><p className="mt-1">Última manutenção: <strong className="text-[#53575B]">{formatDate(room.lastMaintenance)}</strong></p></div></button>;
}

function RoomCount({ label, value }: { label: string; value: number }) { return <span><strong className="block text-base text-slate-800">{value}</strong><span className="text-[11px] text-slate-500">{label}</span></span>; }
