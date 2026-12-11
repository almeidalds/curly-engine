import { Archive, BedDouble, CheckCircle2, Clock3, Download, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORIES, PAGE_SIZE } from '../config/constants';
import type { MaintenanceRequest } from '../types';
import { formatDate, formatDuration, matchesSearch, toSaoPauloDateKey } from '../utils/format';
import { MetricCard } from '../components/maintenance/MetricCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';

export function HistoryPage({ requests, readOnly, onSelect }: { requests: MaintenanceRequest[]; readOnly: boolean; onSelect: (request: MaintenanceRequest) => void }) {
  const [search, setSearch] = useState('');
  const [room, setRoom] = useState('');
  const [category, setCategory] = useState('');
  const [assignee, setAssignee] = useState('');
  const [openedStart, setOpenedStart] = useState('');
  const [openedEnd, setOpenedEnd] = useState('');
  const [completedStart, setCompletedStart] = useState('');
  const [completedEnd, setCompletedEnd] = useState('');
  const [page, setPage] = useState(1);
  const completed = requests.filter((request) => request.status === 'Concluído');
  const filtered = useMemo(() => completed.filter((request) => { const openedDate = toSaoPauloDateKey(request.openedAt); const completedDate = toSaoPauloDateKey(request.completedAt); return matchesSearch(request, search) && (!room || request.room === room) && (!category || request.categories.includes(category)) && (!assignee || request.assignee === assignee) && (!openedStart || openedDate >= openedStart) && (!openedEnd || openedDate <= openedEnd) && (!completedStart || completedDate >= completedStart) && (!completedEnd || completedDate <= completedEnd); }), [completed, search, room, category, assignee, openedStart, openedEnd, completedStart, completedEnd]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const durations = filtered.flatMap((item) => {
    if (!item.completedAt) return [];
    const duration = new Date(item.completedAt).getTime() - new Date(item.openedAt).getTime();
    return Number.isFinite(duration) && duration >= 0 ? [duration / 3600000] : [];
  });
  const averageHours = durations.length ? durations.reduce((sum, duration) => sum + duration, 0) / durations.length : 0;
  const assignees = [...new Set(completed.map((item) => item.assignee).filter((name): name is string => Boolean(name)))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const exportCsv = () => {
    const rows = [['Protocolo', 'Quarto', 'Categoria', 'Problema', 'Serviço realizado', 'Data de abertura', 'Data de conclusão', 'Responsável'], ...filtered.map((item) => [item.protocol, item.room, item.category, item.description, item.serviceDescription ?? '', item.openedAt, item.completedAt ?? '', item.assignee ?? ''])];
    const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'historico-manutencao-ctm.csv'; link.click(); URL.revokeObjectURL(url);
  };

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow"><Archive size={14} /> Registros concluídos</p><h1 className="page-title">Histórico</h1><p className="page-subtitle">Consulte manutenções concluídas e os serviços executados.</p></div><Button icon={<Download size={16} />} onClick={exportCsv} disabled={readOnly || !filtered.length} title="Exportação indisponível até a validação das permissões administrativas">Exportar CSV</Button></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><MetricCard label="Manutenções concluídas" value={filtered.length} icon={CheckCircle2} tone="green" /><MetricCard label="Quartos atendidos" value={new Set(filtered.map((item) => item.room)).size} icon={BedDouble} tone="blue" /><MetricCard label="Tempo médio de conclusão" value={averageHours ? `${averageHours.toFixed(1)}h` : '—'} icon={Clock3} tone="navy" /></div>
    <div className="filter-surface grid gap-3 md:grid-cols-3 xl:grid-cols-9"><div className="relative md:col-span-2"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="field pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar protocolo, missionário ou problema" /></div><select className="field" value={room} onChange={(event) => setRoom(event.target.value)}><option value="">Todos os quartos</option>{[...new Set(completed.map((item) => item.room))].sort().map((item) => <option key={item}>{item}</option>)}</select><select className="field" value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Todas as categorias</option>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select><select className="field" value={assignee} onChange={(event) => setAssignee(event.target.value)}><option value="">Todos os responsáveis</option>{assignees.map((item) => <option key={item}>{item}</option>)}</select><input type="date" className="field" value={openedStart} onChange={(event) => setOpenedStart(event.target.value)} title="Abertura a partir de" /><input type="date" className="field" value={openedEnd} onChange={(event) => setOpenedEnd(event.target.value)} title="Abertura até" /><input type="date" className="field" value={completedStart} onChange={(event) => setCompletedStart(event.target.value)} title="Conclusão a partir de" /><div className="flex gap-2"><input type="date" className="field min-w-0" value={completedEnd} onChange={(event) => setCompletedEnd(event.target.value)} title="Conclusão até" /><button onClick={() => { setSearch(''); setRoom(''); setCategory(''); setAssignee(''); setOpenedStart(''); setOpenedEnd(''); setCompletedStart(''); setCompletedEnd(''); }} className="icon-button shrink-0" aria-label="Limpar filtros"><X size={17} /></button></div></div>
    <section className="panel overflow-hidden">{paged.length ? <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{['Protocolo', 'Quarto', 'Categoria', 'Problema relatado', 'Serviço realizado', 'Abertura', 'Conclusão', 'Responsável', 'Tempo'].map((label) => <th key={label} className="border-b border-slate-200 px-3 py-3">{label}</th>)}</tr></thead><tbody>{paged.map((request) => <tr key={request.id} onClick={() => onSelect(request)} className="cursor-pointer border-b border-slate-100 hover:bg-brand-light/40"><td className="whitespace-nowrap px-3 py-3 font-bold text-brand-dark">{request.protocol}</td><td className="px-3 py-3 font-bold">{request.room}</td><td className="px-3 py-3">{request.category}</td><td className="max-w-52 px-3 py-3 text-slate-600">{request.description}</td><td className="max-w-52 px-3 py-3 text-slate-600">{request.serviceDescription}</td><td className="whitespace-nowrap px-3 py-3 text-slate-500">{formatDate(request.openedAt)}</td><td className="whitespace-nowrap px-3 py-3 text-slate-500">{formatDate(request.completedAt)}</td><td className="whitespace-nowrap px-3 py-3">{request.assignee}</td><td className="whitespace-nowrap px-3 py-3">{formatDuration(request.openedAt, request.completedAt)}</td></tr>)}</tbody></table></div> : <EmptyState title="Nenhuma manutenção concluída" />}<div className="border-t border-slate-200 px-4 py-3"><Pagination page={page} totalPages={totalPages} totalItems={filtered.length} onChange={setPage} /></div></section>
  </div>;
}
