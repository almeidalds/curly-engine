import { FlaskConical } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AppHeader } from './components/layout/AppHeader';
import { DetailsDrawer } from './components/maintenance/DetailsDrawer';
import { PageSkeleton } from './components/ui/Skeleton';
import { Toast } from './components/ui/Toast';
import { useMaintenance } from './hooks/useMaintenance';
import { HistoryPage } from './pages/HistoryPage';
import { OverviewPage } from './pages/OverviewPage';
import { RequestsPage } from './pages/RequestsPage';
import { RoomsPage } from './pages/RoomsPage';
import type { MaintenanceStatus } from './types';

export type AppPage = 'overview' | 'requests' | 'rooms' | 'history';
type RequestPreset = { status?: MaintenanceStatus | 'Todas'; category?: string; room?: string; search?: string };

export default function App() {
  const { requests, loading, saving, toast, setToast, refresh, transition, saveNotes, addPhoto, removePhoto, linkRelated } = useMaintenance();
  const [page, setPage] = useState<AppPage>('overview');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requestPreset, setRequestPreset] = useState<RequestPreset | undefined>();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const selected = useMemo(() => requests.find((request) => request.id === selectedId) ?? null, [requests, selectedId]);

  const openRequests = (preset?: RequestPreset) => {
    if (preset?.status === 'Concluído') {
      setPage('history');
      return;
    }
    setRequestPreset(preset ? { ...preset } : undefined);
    setPage('requests');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#EDF4F7] text-[#53575B]">
      <AppHeader page={page} loading={loading} collapsed={sidebarCollapsed} onToggleSidebar={() => setSidebarCollapsed((current) => !current)} onNavigate={(nextPage) => { setPage(nextPage); if (nextPage === 'requests') setRequestPreset(undefined); }} onRefresh={refresh} onSearch={(term) => openRequests({ search: term })} />
      <div className={`border-b border-[#D0D3D3] bg-[#EDF4F7] transition-[margin] duration-200 ${sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[220px]'}`}>
        <div className="flex items-start gap-2 px-5 py-2 text-xs font-semibold leading-4 text-[#005175] lg:px-7"><FlaskConical size={14} className="mt-0.5 shrink-0" /><span className="min-w-0">Ambiente de demonstração <span className="font-normal text-[#53575B]">· Dados fictícios · Microsoft Dataverse ainda não conectado</span></span></div>
      </div>

      <div className={`min-h-[calc(100vh-110px)] bg-[#EDF4F7] transition-[margin] duration-200 ${sidebarCollapsed ? 'lg:ml-[76px]' : 'lg:ml-[220px]'}`}>
      <main className="mx-auto max-w-[1500px] px-4 py-7 lg:px-7 lg:py-8">
        {loading && requests.length === 0 ? <PageSkeleton /> : (
          <>
            {page === 'overview' && <OverviewPage requests={requests} onSelect={(request) => setSelectedId(request.id)} onOpenRequests={openRequests} />}
            {page === 'requests' && <RequestsPage requests={requests} preset={requestPreset} saving={saving} onSelect={(request) => setSelectedId(request.id)} onRefresh={refresh} onTransition={transition} />}
            {page === 'rooms' && <RoomsPage requests={requests} onSelectRequest={(request) => setSelectedId(request.id)} />}
            {page === 'history' && <HistoryPage requests={requests} onSelect={(request) => setSelectedId(request.id)} />}
          </>
        )}
      </main>
      </div>

      <DetailsDrawer
        request={selected}
        allRequests={requests}
        saving={saving}
        onClose={() => setSelectedId(null)}
        onSelectRelated={(request) => setSelectedId(request.id)}
        onTransition={transition}
        onSaveNotes={saveNotes}
        onAddPhoto={addPhoto}
        onRemovePhoto={removePhoto}
        onLinkRelated={linkRelated}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
