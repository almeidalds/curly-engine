import { BedDouble, Building2, ClipboardList, Database, History, LayoutDashboard, PanelLeftClose, PanelLeftOpen, RefreshCw, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CURRENT_USER } from '../../config/constants';
import type { AppPage } from '../../App';

const pages: { id: AppPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'requests', label: 'Solicitações', icon: ClipboardList },
  { id: 'rooms', label: 'Quartos', icon: BedDouble },
  { id: 'history', label: 'Histórico', icon: History },
];

interface AppHeaderProps {
  page: AppPage;
  loading: boolean;
  collapsed: boolean;
  onToggleSidebar: () => void;
  onNavigate: (page: AppPage) => void;
  onRefresh: () => void;
  onSearch: (term: string) => void;
}

export function AppHeader({ page, loading, collapsed, onToggleSidebar, onNavigate, onRefresh, onSearch }: AppHeaderProps) {
  const [search, setSearch] = useState('');
  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (search.trim()) onSearch(search.trim());
  };

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-50 hidden flex-col border-r border-[#D0D3D3] bg-white shadow-[4px_0_18px_rgba(0,48,87,0.045)] transition-[width] duration-200 lg:flex ${collapsed ? 'w-[76px]' : 'w-[220px]'}`}>
        <div className={`flex min-h-[68px] items-center border-b border-[#E0E2E2] ${collapsed ? 'px-2' : 'px-4'}`}>
          <button onClick={() => onNavigate('overview')} className="flex min-w-0 items-center gap-3 text-left" aria-label="Ir para Visão Geral" title={collapsed ? 'CTM Brasil — Manutenção' : undefined}>
            <span className={`grid shrink-0 place-items-center rounded-xl bg-[#006184] text-white ${collapsed ? 'h-8 w-8' : 'h-9 w-9'}`}><Building2 size={collapsed ? 17 : 19} /></span>
            {!collapsed && <span className="min-w-0"><span className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#006184]">CTM Brasil</span><span className="mt-0.5 block text-sm font-bold leading-4 text-black">Manutenção</span></span>}
          </button>
          <button onClick={onToggleSidebar} className={`ml-auto grid shrink-0 place-items-center rounded-lg text-[#676B6E] hover:bg-[#EFEFE7] hover:text-[#006184] ${collapsed ? 'h-7 w-7' : 'h-8 w-8'}`} aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'} title={collapsed ? 'Expandir menu' : 'Recolher menu'}>
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>

        <div className={`flex-1 py-5 ${collapsed ? 'px-2' : 'px-3'}`}>
          {!collapsed && <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">Navegação</p>}
          <nav className="space-y-1.5" aria-label="Navegação principal">
            {pages.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return <button key={item.id} onClick={() => onNavigate(item.id)} title={collapsed ? item.label : undefined} className={`flex min-h-11 w-full items-center rounded-xl text-sm font-semibold transition-colors ${collapsed ? 'justify-center px-2' : 'gap-3 px-3'} ${active ? 'bg-[#003057] text-white shadow-[0_5px_14px_rgba(0,48,87,0.2)]' : 'text-[#676B6E] hover:bg-[#EFEFE7] hover:text-[#005175]'}`}><Icon size={18} strokeWidth={active ? 2.2 : 1.8} />{!collapsed && item.label}</button>;
            })}
          </nav>
        </div>

        {!collapsed && <div className="m-3 rounded-2xl border border-[#D0D3D3] bg-[#EFEFE7] p-3">
          <div className="flex items-center gap-2 text-[#006184]"><Database size={15} /><span className="text-[11px] font-bold uppercase tracking-[0.1em]">Demonstração</span></div>
          <p className="mt-2 text-xs leading-4 text-[#676B6E]">Dados simulados. Dataverse ainda não conectado.</p>
        </div>}
        <div className={`flex items-center border-t border-[#E0E2E2] py-4 ${collapsed ? 'justify-center px-2' : 'gap-2.5 px-4'}`} title={collapsed ? `${CURRENT_USER.name} — Administrador` : undefined}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#006184] text-xs font-bold text-white">AF</span>
          {!collapsed && <span className="min-w-0"><span className="block truncate text-sm font-bold text-black">{CURRENT_USER.name}</span><span className="block text-[11px] text-[#878A8C]">Administrador</span></span>}
        </div>
      </aside>

      <header className={`sticky top-0 z-40 border-b border-[#D0D3D3] bg-white transition-[margin] duration-200 lg:px-2 ${collapsed ? 'lg:ml-[76px]' : 'lg:ml-[220px]'}`}>
        <div className="flex min-h-[68px] items-center gap-3 px-4 lg:px-5">
          <button onClick={() => onNavigate('overview')} className="flex shrink-0 items-center gap-2.5 lg:hidden" aria-label="Ir para Visão Geral">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#006184] text-white"><Building2 size={18} /></span>
            <span className="hidden text-left sm:block"><span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#006184]">CTM Brasil</span><span className="block text-sm font-bold text-black">Manutenção</span></span>
          </button>

          <form onSubmit={submitSearch} className="relative hidden w-full max-w-md lg:block">
            <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-10 w-full rounded-xl border border-transparent bg-[#E0E2E2] pl-10 pr-4 text-sm text-[#53575B] outline-none transition-colors placeholder:text-[#878A8C] hover:border-[#BDC0C0] focus:border-[#006184] focus:bg-white" placeholder="Buscar protocolo, quarto ou solicitante" />
          </form>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={onRefresh} disabled={loading} className="grid h-10 w-10 place-items-center rounded-xl border border-[#D0D3D3] bg-white text-[#676B6E] transition-colors hover:bg-[#EFEFE7] hover:text-[#006184] disabled:opacity-50" aria-label="Atualizar dados" title="Atualizar dados"><RefreshCw size={17} className={loading ? 'animate-spin' : ''} /></button>
            <div className="flex items-center gap-2 rounded-xl border border-[#D0D3D3] bg-[#EFEFE7] py-1 pl-1 pr-2.5 lg:hidden">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#003057] text-xs font-bold text-white">AF</span>
              <span className="hidden text-left sm:block"><span className="block text-xs font-bold text-black">{CURRENT_USER.name}</span><span className="block text-[10px] text-[#878A8C]">Administrador</span></span>
            </div>
            <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 lg:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#003057] text-xs font-bold text-white">AF</span>
              <span><span className="block text-sm font-bold leading-4 text-black">{CURRENT_USER.name}</span><span className="block text-[11px] text-[#878A8C]">Administrador</span></span>
            </div>
          </div>
        </div>

        <nav className="flex overflow-x-auto border-t border-slate-100 px-3 pb-2 pt-2 lg:hidden" aria-label="Navegação principal móvel">
          {pages.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return <button key={item.id} onClick={() => onNavigate(item.id)} className={`flex min-h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold ${active ? 'bg-[#003057] text-white' : 'text-[#676B6E]'}`}><Icon size={15} />{item.label}</button>;
          })}
        </nav>
      </header>
    </>
  );
}
