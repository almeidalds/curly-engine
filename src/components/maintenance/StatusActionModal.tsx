import { useEffect, useState } from 'react';
import type { MaintenanceRequest, MaintenanceStatus, User } from '../../types';
import type { TransitionPayload } from '../../services/maintenanceService';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export type { TransitionPayload } from '../../services/maintenanceService';

interface StatusActionModalProps {
  request: MaintenanceRequest;
  currentUser: User | null;
  targetStatus: MaintenanceStatus;
  open: boolean;
  saving: boolean;
  onClose: () => void;
  onConfirm: (payload: TransitionPayload) => Promise<unknown>;
}

export function StatusActionModal({ request, currentUser, targetStatus, open, saving, onClose, onConfirm }: StatusActionModalProps) {
  const [assigneeId, setAssigneeId] = useState('');
  const [reason, setReason] = useState('');
  const [service, setService] = useState(request.serviceDescription ?? '');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setAssigneeId(request.status === 'Novo' ? (currentUser?.id ?? '') : (request.assigneeId ?? ''));
    setReason('');
    setService(request.serviceDescription ?? '');
    setNotes('');
    setError('');
  }, [open, request, currentUser]);

  const isStart = request.status === 'Novo' && targetStatus === 'Em atendimento';
  const title = targetStatus === 'Em atendimento'
    ? (request.status === 'Pendente' ? 'Retomar atendimento' : 'Iniciar atendimento')
    : targetStatus === 'Pendente' ? 'Marcar como pendente' : 'Concluir manutenção';

  const submit = async () => {
    if (isStart && !assigneeId) return setError('Selecione o funcionário responsável.');
    if (targetStatus === 'Pendente' && !reason.trim()) return setError('O motivo da pendência é obrigatório.');
    if (targetStatus === 'Concluído' && !service.trim()) return setError('A descrição do serviço realizado é obrigatória.');
    const result = await onConfirm({
      assigneeId: isStart ? assigneeId : undefined,
      assignee: isStart ? currentUser?.name : request.assignee,
      pendingReason: targetStatus === 'Pendente' ? reason : undefined,
      serviceDescription: targetStatus === 'Concluído' ? service : undefined,
      notes: notes.trim() || undefined,
    });
    if (result) onClose();
  };

  return (
    <Modal
      open={open}
      title={title}
      description={`${request.protocol} · Quarto ${request.room}`}
      onClose={onClose}
      footer={<><Button onClick={onClose} disabled={saving}>Cancelar</Button><Button variant="primary" loading={saving} disabled={!currentUser} onClick={submit}>Confirmar</Button></>}
    >
      <div className="space-y-4">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
            <span><strong className="text-slate-700">Categoria:</strong> {request.category}</span>
            <span><strong className="text-slate-700">Responsável:</strong> {request.assignee ?? 'Não definido'}</span>
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Problema relatado</p>
          <p className="mt-1 text-sm text-slate-700">{request.description}</p>
        </div>

        {isStart && (
          <label className="block text-sm font-medium text-slate-700">Funcionário responsável <span className="text-red-600">*</span>
            <select value={assigneeId} onChange={(event) => setAssigneeId(event.target.value)} className="field mt-1.5">
              <option value="">Selecione</option>
              {currentUser && <option value={currentUser.id}>{currentUser.name} (eu)</option>}
            </select>
            <span className="mt-1.5 block text-xs font-normal text-slate-500">Atribuição a terceiros fica indisponível até a configuração de operadores autorizados no Dataverse.</span>
          </label>
        )}

        {targetStatus === 'Pendente' && (
          <label className="block text-sm font-medium text-slate-700">Motivo da pendência <span className="text-red-600">*</span>
            <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} className="field mt-1.5 resize-none" placeholder="Ex.: aguardando peça de reposição" />
          </label>
        )}

        {targetStatus === 'Concluído' && (
          <label className="block text-sm font-medium text-slate-700">Descrição do serviço realizado <span className="text-red-600">*</span>
            <textarea value={service} onChange={(event) => setService(event.target.value)} rows={4} className="field mt-1.5 resize-none" placeholder="Descreva objetivamente o reparo executado" />
          </label>
        )}

        {(targetStatus === 'Pendente' || targetStatus === 'Concluído') && (
          <label className="block text-sm font-medium text-slate-700">Observações adicionais
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} className="field mt-1.5 resize-none" placeholder="Informação adicional para o histórico" />
          </label>
        )}
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
      </div>
    </Modal>
  );
}
