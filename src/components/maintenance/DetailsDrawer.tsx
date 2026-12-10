import { Camera, CheckCircle2, ChevronRight, Clock3, ExternalLink, Link2, MailCheck, Play, RefreshCcw, Trash2, Upload, UserRound, Wrench, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CURRENT_USER } from '../../config/constants';
import type { EvidenceType, MaintenanceRequest, MaintenanceStatus } from '../../types';
import { formatDate } from '../../utils/format';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import { StatusActionModal, type TransitionPayload } from './StatusActionModal';

interface DetailsDrawerProps {
  request: MaintenanceRequest | null;
  allRequests: MaintenanceRequest[];
  saving: boolean;
  onClose: () => void;
  onSelectRelated: (request: MaintenanceRequest) => void;
  onTransition: (id: string, status: MaintenanceStatus, payload?: TransitionPayload) => Promise<unknown>;
  onSaveNotes: (id: string, notes: string) => Promise<unknown>;
  onAddPhoto: (id: string, file: File, type: EvidenceType, description: string) => Promise<unknown>;
  onRemovePhoto: (id: string, photoId: string) => Promise<unknown>;
  onLinkRelated: (id: string, relatedId: string) => Promise<unknown>;
}

export function DetailsDrawer({ request, allRequests, saving, onClose, onSelectRelated, onTransition, onSaveNotes, onAddPhoto, onRemovePhoto, onLinkRelated }: DetailsDrawerProps) {
  const [notes, setNotes] = useState('');
  const [targetStatus, setTargetStatus] = useState<MaintenanceStatus | null>(null);
  const [photoType, setPhotoType] = useState<EvidenceType>('Antes da manutenção');
  const [photoDescription, setPhotoDescription] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setNotes(request?.notes ?? ''), [request?.id, request?.notes]);
  if (!request) return null;

  const related = allRequests.filter((item) => request.relatedRequestIds.includes(item.id));
  const possibleRelated = allRequests.filter((item) => item.id !== request.id && item.room === request.room && item.category === request.category && item.status !== 'Concluído' && !request.relatedRequestIds.includes(item.id));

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
      <div className="fixed inset-0 z-50 bg-slate-950/30" onClick={onClose} />
      <aside className="fixed inset-y-0 right-0 z-[55] flex w-full flex-col border-l border-[#d7e0e4] bg-white shadow-[0_0_35px_rgba(15,23,42,0.14)] md:w-[680px]" aria-label={`Detalhes da solicitação ${request.protocol}`}>
        <div className="flex items-start justify-between border-b border-brand-dark bg-brand-dark px-5 py-5 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-sky-100">{request.protocol}</span><StatusBadge status={request.status} /></div>
            <div className="mt-2 flex items-end gap-3"><h2 className="text-2xl font-bold tracking-[-0.025em] text-white">Quarto {request.room}</h2><span className="pb-1 text-sm text-sky-100">{request.category}</span></div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-sky-100/80"><Clock3 size={13} /> Solicitado em {formatDate(request.openedAt, true)}</p>
          </div>
          <button onClick={onClose} className="rounded-lg border border-white/15 p-2 text-white hover:bg-white/10" aria-label="Fechar painel"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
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
              <section className="rounded-lg border border-sky-200 bg-sky-50 p-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-sky-900"><Link2 size={16} /> Solicitações possivelmente relacionadas</h3>
                <p className="mt-1 text-xs text-sky-800">Mesmo quarto e categoria. Nenhum registro será combinado automaticamente.</p>
                <div className="mt-3 space-y-2">
                  {[...related, ...possibleRelated].map((item) => {
                    const isLinked = request.relatedRequestIds.includes(item.id);
                    return <div key={item.id} className="flex items-center gap-2 rounded-md border border-sky-200 bg-white p-1.5">
                      <button onClick={() => onSelectRelated(item)} className="flex min-w-0 flex-1 items-center justify-between px-1.5 py-1 text-left text-sm">
                        <span className="truncate"><strong className="text-brand-dark">{item.protocol}</strong><span className="ml-2 text-slate-600">{item.status}</span>{isLinked && <span className="ml-2 text-xs font-semibold text-sky-700">Vinculada</span>}</span><ChevronRight size={16} className="shrink-0 text-slate-400" />
                      </button>
                      {!isLinked && CURRENT_USER.role === 'admin' && <Button size="sm" icon={<Link2 size={14} />} loading={saving} onClick={() => onLinkRelated(request.id, item.id)}>Vincular</Button>}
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
              <label className="mt-4 block text-sm font-medium text-slate-700">Observações internas
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} className="field mt-1.5 resize-none" placeholder="Registre informações úteis para a equipe" readOnly={request.status === 'Concluído'} />
              </label>
              {request.status !== 'Concluído' && <Button className="mt-2" size="sm" loading={saving} onClick={() => onSaveNotes(request.id, notes)}>Salvar observações</Button>}
            </section>

            <section>
              <div className="flex items-center justify-between gap-3"><h3 className="section-title">Fotografias da manutenção</h3><span className="text-xs text-slate-500">{request.photos.length} arquivo{request.photos.length === 1 ? '' : 's'}</span></div>
              {request.photos.length > 0 ? (
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {request.photos.map((photo) => (
                    <div key={photo.id} className="group overflow-hidden rounded-md border border-slate-200 bg-white">
                      <button onClick={() => setPreview(photo.url)} className="block aspect-[4/3] w-full overflow-hidden bg-slate-100"><img src={photo.url} alt={photo.description ?? photo.fileName} className="h-full w-full object-cover" /></button>
                      <div className="p-2"><p className="truncate text-xs font-semibold text-slate-700">{photo.type}</p><p className="mt-0.5 truncate text-xs text-slate-500">{photo.description || photo.fileName}</p><div className="mt-2 flex items-center justify-between"><span className="text-[11px] text-slate-400">{formatDate(photo.createdAt)}</span>{CURRENT_USER.role === 'admin' && <button onClick={() => { if (window.confirm('Remover esta fotografia?')) void onRemovePhoto(request.id, photo.id); }} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Excluir fotografia"><Trash2 size={14} /></button>}</div></div>
                    </div>
                  ))}
                </div>
              ) : <div className="mt-3 rounded-md border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500"><Camera size={22} className="mx-auto mb-2 text-slate-400" />Nenhuma fotografia adicionada.</div>}
              <div className="mt-3 grid gap-2 rounded-xl border border-[#dfe5e8] bg-[#f7f9fa] p-3 sm:grid-cols-[1fr_1fr_auto]">
                <select className="field" value={photoType} onChange={(event) => setPhotoType(event.target.value as EvidenceType)}><option>Antes da manutenção</option><option>Durante a manutenção</option><option>Depois da manutenção</option></select>
                <input className="field" value={photoDescription} onChange={(event) => setPhotoDescription(event.target.value)} placeholder="Descrição opcional" />
                <Button icon={<Upload size={16} />} loading={saving} onClick={() => fileRef.current?.click()}>Adicionar</Button>
                <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple className="hidden" onChange={(event) => { const files = Array.from(event.target.files ?? []); files.forEach((file) => void upload(file)); }} />
              </div>
            </section>

            <section>
              <h3 className="section-title">Histórico de atividades</h3>
              <ol className="mt-4 space-y-0">
                {[...request.activities].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).map((event, index) => (
                  <li key={event.id} className="relative flex gap-3 pb-5"><span className="relative z-10 mt-1 h-3 w-3 shrink-0 rounded-full border-2 border-brand bg-white" />{index < request.activities.length - 1 && <span className="absolute left-[5px] top-4 h-full w-px bg-slate-200" />}<div className="min-w-0"><p className="text-sm font-semibold text-slate-800">{event.type}</p><p className="mt-0.5 text-sm text-slate-600">{event.description}</p><p className="mt-1 text-xs text-slate-400">{formatDate(event.timestamp, true)} · {event.performedBy}</p></div></li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-[#dce4e8] bg-white px-5 py-3.5 shadow-[0_-4px_12px_rgba(15,23,42,0.035)]">
          {request.status === 'Novo' && <Button variant="primary" icon={<Play size={16} />} onClick={() => setTargetStatus('Em atendimento')}>Iniciar atendimento</Button>}
          {request.status === 'Em atendimento' && <><Button icon={<Clock3 size={16} />} onClick={() => setTargetStatus('Pendente')}>Marcar pendente</Button><Button variant="primary" icon={<CheckCircle2 size={16} />} onClick={() => setTargetStatus('Concluído')}>Concluir</Button></>}
          {request.status === 'Pendente' && <Button variant="primary" icon={<RefreshCcw size={16} />} onClick={() => setTargetStatus('Em atendimento')}>Retomar atendimento</Button>}
          {request.status === 'Concluído' && CURRENT_USER.role === 'admin' && <Button icon={<Wrench size={16} />} onClick={() => setTargetStatus('Novo')}>Reabrir solicitação</Button>}
        </div>
      </aside>

      <StatusActionModal request={request} targetStatus={targetStatus ?? 'Novo'} open={targetStatus !== null} saving={saving} onClose={() => setTargetStatus(null)} onConfirm={(payload) => onTransition(request.id, targetStatus!, payload)} />
      <Modal open={!!preview} title="Fotografia da manutenção" onClose={() => setPreview(null)}><img src={preview ?? ''} alt="Fotografia ampliada" className="max-h-[65vh] w-full rounded-md object-contain" /></Modal>
    </>,
    document.body,
  );
}

function Info({ label, value, icon, highlight = false }: { label: string; value: string; icon?: React.ReactNode; highlight?: boolean }) {
  return <div><p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{icon}{label}</p><p className={`mt-1 break-words text-sm ${highlight ? 'font-semibold text-emerald-800' : 'text-slate-800'}`}>{value}</p></div>;
}
