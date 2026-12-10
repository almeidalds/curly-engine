import { CheckCircle2, CircleDot, Clock3, Wrench } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MaintenanceRequest, MaintenanceStatus } from '../types';
import { formatDate } from '../utils/format';
import { MetricCard } from '../components/maintenance/MetricCard';
import { RequestCards } from '../components/maintenance/RequestCards';
import { RequestTable } from '../components/maintenance/RequestTable';

export function OverviewPage({ requests, onSelect, onOpenRequests }: { requests: MaintenanceRequest[]; onSelect: (request: MaintenanceRequest) => void; onOpenRequests: (preset?: { status?: MaintenanceStatus | 'Todas'; category?: string; room?: string }) => void }) {
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-10');
  const inPeriod = useMemo(() => requests.filter((request) => request.openedAt.slice(0, 10) >= startDate && request.openedAt.slice(0, 10) <= endDate), [requests, startDate, endDate]);
  const count = (status: MaintenanceStatus) => inPeriod.filter((request) => request.status === status).length;
  const recent = [...inPeriod].sort((a, b) => b.openedAt.localeCompare(a.openedAt)).slice(0, 6);
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    inPeriod.forEach((request) => counts.set(request.category, (counts.get(request.category) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [inPeriod]);
  const maxCategory = Math.max(...categories.map(([, value]) => value), 1);
  const rooms = useMemo(() => {
    const map = new Map<string, MaintenanceRequest[]>();
    requests.filter((request) => request.status !== 'Concluído').forEach((request) => map.set(request.room, [...(map.get(request.room) ?? []), request]));
    return [...map.entries()].sort((a, b) => b[1].length - a[1].length).slice(0, 5);
  }, [requests]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div><h1 className="page-title">Visão Geral</h1><p className="page-subtitle">Acompanhe e gerencie as solicitações de manutenção do CTM Brasil.</p></div>
        <div className="filter-surface flex flex-wrap items-end gap-2">
          <label className="text-xs font-semibold text-slate-500">Data inicial<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className="field mt-1 block w-36" /></label>
          <label className="text-xs font-semibold text-slate-500">Data final<input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} className="field mt-1 block w-36" /></label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <MetricCard label="Novas solicitações" value={count('Novo')} helper="Aguardando início" icon={CircleDot} tone="blue" onClick={() => onOpenRequests({ status: 'Novo' })} />
        <MetricCard label="Em atendimento" value={count('Em atendimento')} helper="Serviços em execução" icon={Wrench} tone="navy" onClick={() => onOpenRequests({ status: 'Em atendimento' })} />
        <MetricCard label="Pendentes" value={count('Pendente')} helper="Aguardando uma condição" icon={Clock3} tone="amber" onClick={() => onOpenRequests({ status: 'Pendente' })} />
        <MetricCard label="Concluídas" value={count('Concluído')} helper="No período selecionado" icon={CheckCircle2} tone="green" onClick={() => onOpenRequests({ status: 'Concluído' })} />
      </div>

      <section className="panel">
        <div className="panel-header"><div><h2 className="panel-title">Solicitações recentes</h2><p className="panel-subtitle">Registros mais recentes no período selecionado</p></div><button onClick={() => onOpenRequests()} className="text-sm font-semibold text-brand hover:text-brand-dark">Ver todas as solicitações</button></div>
        <div className="hidden md:block"><RequestTable requests={recent} onSelect={onSelect} compact /></div>
        <div className="p-3 md:hidden"><RequestCards requests={recent} onSelect={onSelect} /></div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-5 lg:p-6">
          <div><h2 className="panel-title">Solicitações por categoria</h2><p className="panel-subtitle">Distribuição no período</p></div>
          <div className="mt-5 space-y-4">
            {categories.map(([category, value]) => (
              <button key={category} onClick={() => onOpenRequests({ category })} className="block w-full text-left">
                <span className="flex items-center justify-between text-sm"><span className="font-medium text-slate-700">{category}</span><strong className="text-slate-900">{value}</strong></span>
                <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max((value / maxCategory) * 100, 10)}%` }} /></span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel p-5 lg:p-6">
          <div><h2 className="panel-title">Quartos com solicitações abertas</h2><p className="panel-subtitle">Locais que exigem atenção da equipe</p></div>
          <div className="mt-3 divide-y divide-slate-100">
            {rooms.map(([room, items]) => (
              <button key={room} onClick={() => onOpenRequests({ room })} className="-mx-2 flex w-[calc(100%+1rem)] items-center justify-between gap-4 rounded-lg px-2 py-3 text-left transition-colors hover:bg-[#B0EEFC]/20">
                <span className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-12 place-items-center rounded-lg border border-[#7DE3F4] bg-[#B0EEFC] font-bold text-[#005175]">{room}</span><span className="min-w-0"><span className="block text-sm font-semibold text-slate-800">{items.length} solicitação{items.length > 1 ? 'ões' : ''} aberta{items.length > 1 ? 's' : ''}</span><span className="block truncate text-xs text-slate-500">{[...new Set(items.map((item) => item.category))].join(' · ')}</span></span></span>
                <span className="shrink-0 text-right text-xs text-slate-500"><span className="block">Mais antiga</span><strong className="text-slate-700">{formatDate([...items].sort((a, b) => a.openedAt.localeCompare(b.openedAt))[0].openedAt)}</strong></span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
