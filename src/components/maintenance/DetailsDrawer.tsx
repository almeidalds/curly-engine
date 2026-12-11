import { Camera, CheckCircle2, ChevronRight, Clock3, ExternalLink, Link2, MailCheck, Play, RefreshCcw, Trash2, Upload, UserRound, Wrench, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { canTransition } from '../../services/maintenanceService';
import type { EvidenceType, MaintenanceRequest, MaintenanceStatus, User } from '../../types';
import { formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { StatusActionModal, type TransitionPayload } from './StatusActionModal';

interface DetailsDrawerProps {
  request: MaintenanceRequest | null;
  allRequests: MaintenanceRequest[];
  currentUser: User | null;
  saving: boolean;
  readOnly: boolean;
  photosEnabled: boolean;
  reopenEnabled: boolean;
  onClose: () => void;
  onSelectRelated: (request: MaintenanceRequest) => void;
  onTransition: (id: string, status: MaintenanceStatus, payload?: TransitionPayload) => Promise<unknown>;
  onAssign: (id: string) => Promise<unknown>;
  onSaveNotes: (id: string, notes: string) => Promise<unknown>;
  onAddPhoto: (id: string, file: File, type: EvidenceType, description: string) => Promise<unknown>;
  onRemovePhoto: (id: string, photoId: string) => Promise<unknown>;
  onLinkRelated: (id: string, relatedId: string) => Promise<unknown>;
  onLoadPhoto: (requestId: string, photoId: string) => Promise<void>;
}

export function DetailsDrawer({ request, allRequests, currentUser, saving, readOnly, photosEnabled, reopenEnabled, onClose, onSelectRelated, onTransition, onAssign, onSaveNotes, onAddPhoto, onRemovePhoto, onLinkRelated, onLoadPhoto }: DetailsDrawerProps) {
  const [notes, setNotes] = useState('');
  const [targetStatus, setTargetStatus] = useState<MaintenanceStatus | null>(null);
  const [photoType, setPhotoType] = useState<EvidenceType>('Antes da manutenção');
  const [photoDescription, setPhotoDescription] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setNotes(''), [request?.id]);
  if (!request) return null;

  const related = allRequests.filter((item) => request.relatedRequestIds.includes(item.id));
  const possibleRelated = allRequests.filter((item) => item.id !== request.id && item.room === request.room && item.categories.some((category) => request.categories.includes(category)) && item.status !== 'Concluído' && !request.relatedRequestIds.includes(item.id));

  const upload = async (file?: File) => {
    if (!file) return;
    const result = await onAddPhoto(request.id, file, photoType, photoDescription);
    if (result) {
      setPhotoDescription('');
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return createPortal(
    <>
      <div className="fixed inset-0 z-50 bg-[#062A40]/45 backdrop-blur-[3px]" onClick={onClose} />
      <aside
        className="fixed left-1/2 top-1/2 z-[55] flex h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-[1040px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-[10px] border border-white/50 bg-white shadow-[0_24px_70px_rgba(7,42,62,0.24)] sm:h-[calc(100vh-2rem)] sm:w-[calc(100%-2rem)] sm:max-h-[940px]"
        aria-label={`Detalhes da solicitação ${request.protocol}`}
        aria-modal="true"
        role="dialog"
      >
        <div className="flex shrink-0 items-start justify-between border-b border-[#0A5275] bg-[#073B5B] px-5 py-5 text-white sm:px-6">
          <div>
            <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-sky-100">{request.protocol}</span><StatusBadge status={request.status} /></div>
            <div className="mt-2 flex items-end gap-3"><h2 className="text-2xl font-bold tracking-[-0.025em] text-white">Quarto {request.room}</h2><span className="pb-1 text-sm text-sky-100">{request.category}</span></div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-sky-100/80"><Clock3 size={13} /> Solicitado em {formatDate(request.openedAt, true)}</p>
          </div>
          <button onClick={onClose} className="rounded-lg border border-white/15 p-2.5 text-white transition-colors hover:bg-white/10" aria-label="Fechar janela"><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#FBFCFD] px-5 py-5 sm:px-6 sm:py-6">
          <div className="space-y-6">
            <section>
              <h3 className="section-title">Informações do missionário</h3>
              <div className="mt-3 grid gap-4 rounded-xl border border-[#dfe5e8] bg-[#f7f9fa] p-4 sm:grid-cols-2">
                <Info label="Nome declarado" value={request.missionaryName} icon={<UserRound size={15} />} />
                <Info label="Missionary ID" value={request.missionaryId} />
                <Info label="Quarto informado" value={request.room} />
                <Info label="E-mail verificado" value={request.verifiedEmail} icon={<MailCheck size={15} className="text-emerald-600" />} highlight />
              </div>
            </section>

            <section>
              <h3 className="section-title">Descrição do problema</h3>
              <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#dfe5e8] bg-white p-4 text-sm leading-6 text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">{request.description}</p>
            </section>

            {(related.length > 0 || possibleRelated.length > 0) && (
              <section className="rounded-xl border border-[#D9E5EA] bg-white p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800"><Link2 size={16} className="text-[#007DA5]" /> Solicitações possivelmente relacionadas</h3>
                <p className="mt-1 text-xs text-slate-500">Mesmo quarto e categoria. Nenhum registro será combinado automaticamente.</p>
                <div className="mt-3 space-y-2">
                  {[...related, ...possibleRelated].map((item) => {
                    const isLinked = request.relatedRequestIds.includes(item.id);
                    return <div key={item.id} className="flex items-center gap-2 rounded-lg border border-[#DCE6EB] bg-[#F8FAFB] p-1.5">
                      <button onClick={() => onSelectRelated(item)} className="flex min-w-0 flex-1 items-center justify-between px-1.5 py-1 text-left text-sm">
                        <span className="truncate"><strong className="text-brand-dark">{item.protocol}</strong><span className="ml-2 text-slate-600">{item.status}</span>{isLinked && <span className="ml-2 text-xs font-semibold text-sky-700">Vinculada</span>}</span><ChevronRight size={16} className="shrink-0 text-slate-400" />
                      </button>
                      {!isLinked && <Button size="sm" icon={<Link2 size={14} />} loading={saving} disabled={readOnly} onClick={() => onLinkRelated(request.id, item.id)}>Vincular</Button>}
                    </div>;
                  })}
                </div>
              </section>
            )}

            <section>
              <h3 className="section-title">Informações do atendimento</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Info label="Responsável" value={request.assignee ?? 'Não definido'} />
                <Info label="Início do atendimento" value={formatDate(request.startedAt, true)} />
                {request.pendingReason && <Info label="Motivo da pendência" value={request.pendingReason} />}
                {request.completedAt && <Info label="Conclusão" value={formatDate(request.completedAt, true)} />}
              </div>
              {request.serviceDescription && <div className="mt-3 rounded-md bg-emerald-50 p-3 text-sm text-emerald-900"><strong className="block text-xs uppercase tracking-wide">Serviço realizado</strong><span className="mt-1 block">{request.serviceDescription}</span></div>}
              {request.notes && <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3"><strong className="block text-xs uppercase tracking-wide text-slate-500">Observações registradas</strong><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{request.notes}</p></div>}
              <label className="mt-4 block text-sm font-medium text-slate-700">Observações internas
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="field mt-1.5 resize-none" placeholder="Adicione uma nova observação para a equipe" readOnly={readOnly || request.status === 'Concluído'} />
              </label>
              {request.status !== 'Concluído' && <Button className="mt-2" size="sm" loading={saving} disabled={readOnly || !notes.trim()} onClick={async () => { const result = await onSaveNotes(request.id, notes); if (result) setNotes(''); }}>Adicionar observação</Button>}
            </section>

            <section>
              <div className="flex items-center justify-between gap-3"><h3 className="section-title">Fotografias da manutenção</h3><span className="text-xs text-slate-500">{request.photos.length} arquivo{request.photos.length === 1 ? '' : 's'}</span></div>
              {request.photos.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {request.photos.map((photo) => (
                    <div key={photo.id} className="group overflow-hidden rounded-md border border-slate-200 bg-white">
                      <button onClick={() => photo.url ? setPreview(photo.url) : void onLoadPhoto(request.id, photo.id)} className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-slate-100">{photo.url ? <img src={photo.url} alt={photo.description ?? photo.fileName} className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-2 text-xs font-semibold text-slate-500"><Camera size={22} />Carregar fotografia</span>}</button>
                      <div className="p-2"><p className="truncate text-xs font-semibold text-slate-700">{photo.type}</p><p className="mt-0.5 truncate text-xs text-slate-500">{photo.description || photo.fileName}</p><div className="mt-2 flex items-center justify-between"><span className="text-[11px] text-slate-400">{formatDate(photo.createdAt)}</span><button disabled={!photosEnabled} onClick={() => { if (window.confirm('Remover esta fotografia?')) void onRemovePhoto(request.id, photo.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-35" aria-label="Excluir fotografia" title="Exclusão de fotografias será implementada em uma etapa posterior"><Trash2 size={14} /></button></div></div>
                    </div>
                  ))}
                </div>
              ) : <div className="mt-3 rounded-md border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500"><Camera size={22} className="mx-auto mb-2 text-slate-400" />Nenhuma fotografia adicionada.</div>}
              <div className="mt-3 grid gap-2 rounded-xl border border-[#dfe5e8] bg-[#f7f9fa] p-3 sm:grid-cols-[1fr_1fr_auto]">
                <select className="field" value={photoType} disabled={!photosEnabled} onChange={(event) => setPhotoType(event.target.value as EvidenceType)}><option>Antes da manutenção</option><option>Durante a manutenção</option><option>Depois da manutenção</option><option>Outros</option></select>
                <input className="field" value={photoDescription} disabled={!photosEnabled} onChange={(event) => setPhotoDescription(event.target.value)} placeholder="Descrição opcional" />
                <Button icon={<Upload size={16} />} loading={saving} disabled={!photosEnabled} title="Upload de fotografias será implementado em uma etapa posterior" onClick={() => fileRef.current?.click()}>Adicionar</Button>
                <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple disabled={!photosEnabled} className="hidden" onChange={(event) => { const files = Array.from(event.target.files ?? []); files.forEach((file) => void upload(file)); }} />
              </div>
            </section>

            <section>
              <h3 className="section-title">Histórico de atividades</h3>
              {request.detailsState === 'loading' && <p className="mt-3 text-sm text-slate-500">Carregando histórico do Dataverse…</p>}
              {request.detailsError && <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">{request.detailsError}</p>}
              <ol className="mt-4 space-y-0">
                {[...request.activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).map((event, index) => (
                  <li key={event.id} className="relative flex gap-3 pb-5"><span className="relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-brand bg-white" />{index < request.activities.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-slate-200" />}<div className="min-w-0"><p className="text-sm font-semibold text-slate-800">{event.type}</p><p className="mt-0.5 text-sm text-slate-600">{event.description}</p><p className="mt-1 text-xs text-slate-400">{formatDate(event.timestamp, true)} · {event.performedBy}</p></div></li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-[#DCE5EA] bg-white px-5 py-4 sm:px-6">
          <span className="mr-auto self-center text-xs font-medium text-slate-400">{currentUser ? `Operando como ${currentUser.name}` : 'Identidade não validada'}</span>
          {currentUser && request.status !== 'Novo' && request.status !== 'Concluído' && request.assigneeId !== currentUser.id && <Button icon={<UserRound size={16} />} loading={saving} disabled={readOnly} onClick={() => onAssign(request.id)}>Assumir atendimento</Button>}
          {request.status === 'Novo' && <Button variant="primary" icon={<Play size={16} />} disabled={readOnly || !canTransition(request.status, 'Em atendimento')} onClick={() => setTargetStatus('Em atendimento')}>Iniciar atendimento</Button>}
          {request.status === 'Em atendimento' && <><Button icon={<Clock3 size={16} />} disabled={readOnly || !canTransition(request.status, 'Pendente')} onClick={() => setTargetStatus('Pendente')}>Marcar pendente</Button><Button variant="primary" icon={<CheckCircle2 size={16} />} disabled={readOnly || !canTransition(request.status, 'Concluído')} onClick={() => setTargetStatus('Concluído')}>Concluir</Button></>}
          {request.status === 'Pendente' && <Button variant="primary" icon={<RefreshCcw size={16} />} disabled={readOnly || !canTransition(request.status, 'Em atendimento')} onClick={() => setTargetStatus('Em atendimento')}>Retomar atendimento</Button>}
          {request.status === 'Concluído' && <Button icon={<Wrench size={16} />} disabled={!reopenEnabled} title="A reabertura exige controle administrativo no Dataverse" onClick={() => setTargetStatus('Em atendimento')}>Reabrir solicitação</Button>}
        </div>
      </aside>

      <StatusActionModal request={request} currentUser={currentUser} targetStatus={targetStatus ?? 'Novo'} open={targetStatus !== null} saving={saving} onClose={() => setTargetStatus(null)} onConfirm={(payload) => onTransition(request.id, targetStatus!, payload)} />
      <Modal open={!!preview} title="Fotografia da manutenção" onClose={() => setPreview(null)}><img src={preview ?? ''} alt="Fotografia ampliada" className="max-h-[65vh] w-full rounded-md object-contain" /></Modal>
    </>,
    document.body,
  );
}

function Info({ label, value, icon, highlight = false }: { label: string; value: string; icon?: React.ReactNode; highlight?: boolean }) {
  return <div><p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{icon}{label}</p><p className={`mt-1 break-words text-sm ${highlight ? 'font-semibold text-emerald-800' : 'text-slate-800'}`}>{value}</p></div>;
}
