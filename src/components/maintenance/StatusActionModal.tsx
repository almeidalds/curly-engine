import { useEffect, useState } from 'react';
import { ASSIGNEES } from '../../config/constants';
import type { MaintenanceRequest, MaintenanceStatus } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export type TransitionPayload = { assignee?: string; pendingReason?: string; serviceDescription?: string; notes?: string; justification?: string };

export function StatusActionModal({ request, targetStatus, open, saving, onClose, onConfirm }: { request: MaintenanceRequest; targetStatus: MaintenanceStatus; open: boolean; saving: boolean; onClose: () => void; onConfirm: (payload: TransitionPayload) => Promise<unknown> }) {
  const [assignee, setAssignee] = useState(request.assignee ?? ASSIGNEES[0]);
  const [reason, setReason] = useState('');
  const [service, setService] = useState(request.serviceDescription ?? '');
  const [notes, setNotes] = useState(request.notes ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setAssignee(request.assignee ?? ASSIGNEES[0]);
      setReason('');
      setService(request.serviceDescription ?? '');
      setNotes(request.notes ?? '');
      setError('');
    }
  }, [open, request]);

  const isReopen = request.status === 'Concluído' && targetStatus === 'Novo';
  const title = isReopen ? 'Reabrir solicitação' : targetStatus === 'Em atendimento' ? (request.status === 'Pendente' ? 'Retomar atendimento' : 'Iniciar atendimento') : targetStatus === 'Pendente' ? 'Marcar como pendente' : 'Concluir manutenção';

  const submit = async () => {
    if (targetStatus === 'Pendente' && !reason.trim()) return setError('O motivo da pendência é obrigatório.');
    if (targetStatus === 'Concluído' && !service.trim()) return setError('A descrição do serviço realizado é obrigatória.');
    if (isReopen && !reason.trim()) return setError('A justificativa para reabertura é obrigatória.');
    const result = await onConfirm({
      assignee,
      pendingReason: targetStatus === 'Pendente' ? reason : undefined,
      serviceDescription: targetStatus === 'Concluído' ? service : undefined,
      notes,
      justification: isReopen ? reason : undefined,
    });
    if (result) onClose();
  };

  return (
    <Modal
      open={open}
      title={title}
      description={`${request.protocol} · Quarto ${request.room}`}
      onClose={onClose}
      footer={<><Button onClick={onClose} disabled={saving}>Cancelar</Button><Button variant="primary" loading={saving} onClick={submit}>Confirmar</Button></>}
    >
      <div className="space-y-4">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Problema relatado</p>
          <p className="mt-1 text-sm text-slate-700">{request.description}</p>
        </div>
        {(targetStatus === 'Em atendimento' || targetStatus === 'Concluído') && (
          <label className="block text-sm font-medium text-slate-700">Funcionário responsável
            <select value={assignee} onChange={(event) => setAssignee(event.target.value)} className="field mt-1.5">
              {ASSIGNEES.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
        )}
        {(targetStatus === 'Pendente' || isReopen) && (
          <label className="block text-sm font-medium text-slate-700">{isReopen ? 'Justificativa da reabertura' : 'Motivo da pendência'} <span className="text-red-600">*</span>
            <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} className="field mt-1.5 resize-none" placeholder={isReopen ? 'Explique por que a solicitação deve ser reaberta' : 'Ex.: aguardando peça de reposição'} />
          </label>
        )}
        {targetStatus === 'Concluído' && (
          <label className="block text-sm font-medium text-slate-700">Descrição do serviço realizado <span className="text-red-600">*</span>
            <textarea value={service} onChange={(event) => setService(event.target.value)} rows={4} className="field mt-1.5 resize-none" placeholder="Descreva objetivamente o reparo executado" />
          </label>
        )}
        {(targetStatus === 'Pendente' || targetStatus === 'Concluído') && (
          <label className="block text-sm font-medium text-slate-700">Observações adicionais
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} className="field mt-1.5 resize-none" />
          </label>
        )}
        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
      </div>
    </Modal>
  );
}
