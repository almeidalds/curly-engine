import { CURRENT_USER } from '../config/constants';
import type { Activity, EvidenceType, MaintenanceRequest, MaintenanceStatus, PhotoEvidence } from '../types';
import { MOCK_REQUESTS } from './mockData';

const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = <T,>(value: T): T => structuredClone(value);

let requests = clone(MOCK_REQUESTS);

const addActivity = (
  request: MaintenanceRequest,
  type: string,
  description: string,
  previousStatus?: MaintenanceStatus,
  newStatus?: MaintenanceStatus,
): Activity => ({
  id: crypto.randomUUID(),
  requestId: request.id,
  type,
  description,
  previousStatus,
  newStatus,
  timestamp: new Date().toISOString(),
  performedBy: CURRENT_USER.name,
});

export const maintenanceService = {
  async list(): Promise<MaintenanceRequest[]> {
    await wait(550);
    return clone(requests);
  },

  async refresh(): Promise<MaintenanceRequest[]> {
    await wait(800);
    return clone(requests);
  },

  async updateFields(id: string, fields: Partial<MaintenanceRequest>): Promise<MaintenanceRequest> {
    await wait();
    const index = requests.findIndex((request) => request.id === id);
    if (index < 0) throw new Error('Solicitação não encontrada.');
    requests[index] = { ...requests[index], ...clone(fields) };
    return clone(requests[index]);
  },

  async transition(
    id: string,
    status: MaintenanceStatus,
    payload: { assignee?: string; pendingReason?: string; serviceDescription?: string; notes?: string; justification?: string } = {},
  ): Promise<MaintenanceRequest> {
    await wait(500);
    const index = requests.findIndex((request) => request.id === id);
    if (index < 0) throw new Error('Solicitação não encontrada.');
    const request = requests[index];
    const previousStatus = request.status;

    if (status === 'Em atendimento' && previousStatus === 'Novo' && !payload.assignee && !request.assignee) {
      throw new Error('Defina um responsável para iniciar o atendimento.');
    }
    if (status === 'Pendente' && !payload.pendingReason?.trim()) {
      throw new Error('Informe o motivo da pendência.');
    }
    if (status === 'Concluído' && !payload.serviceDescription?.trim()) {
      throw new Error('Descreva o serviço realizado.');
    }
    if (previousStatus === 'Concluído' && status !== 'Concluído' && !payload.justification?.trim()) {
      throw new Error('Informe uma justificativa para reabrir a solicitação.');
    }

    const now = new Date().toISOString();
    const next: MaintenanceRequest = {
      ...request,
      status,
      assignee: payload.assignee ?? request.assignee ?? CURRENT_USER.name,
      startedAt: status === 'Em atendimento' && !request.startedAt ? now : request.startedAt,
      completedAt: status === 'Concluído' ? now : undefined,
      pendingReason: status === 'Pendente' ? payload.pendingReason : status === 'Em atendimento' ? undefined : request.pendingReason,
      serviceDescription: payload.serviceDescription ?? request.serviceDescription,
      notes: payload.notes ?? request.notes,
    };

    const event =
      status === 'Em atendimento' && previousStatus === 'Pendente'
        ? ['Atendimento retomado', 'Atendimento retomado pela equipe.']
        : status === 'Em atendimento'
          ? ['Atendimento iniciado', 'Responsável definido e atendimento iniciado.']
          : status === 'Pendente'
            ? ['Solicitação marcada como pendente', payload.pendingReason!]
            : status === 'Concluído'
              ? ['Manutenção concluída', payload.serviceDescription!]
              : ['Solicitação reaberta', payload.justification!];

    next.activities = [addActivity(next, event[0], event[1], previousStatus, status), ...request.activities];
    requests[index] = next;
    return clone(next);
  },

  async addNote(id: string, notes: string): Promise<MaintenanceRequest> {
    await wait();
    const index = requests.findIndex((request) => request.id === id);
    if (index < 0) throw new Error('Solicitação não encontrada.');
    const request = requests[index];
    request.notes = notes;
    request.activities = [addActivity(request, 'Observação adicionada', 'Observações internas atualizadas.'), ...request.activities];
    return clone(request);
  },

  async addPhoto(id: string, file: File, type: EvidenceType, description: string): Promise<MaintenanceRequest> {
    const url = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Não foi possível ler a fotografia.'));
      reader.readAsDataURL(file);
    });
    await wait(350);
    const index = requests.findIndex((request) => request.id === id);
    if (index < 0) throw new Error('Solicitação não encontrada.');
    const evidence: PhotoEvidence = {
      id: crypto.randomUUID(),
      requestId: id,
      url,
      fileName: file.name,
      type,
      description,
      createdAt: new Date().toISOString(),
      createdBy: CURRENT_USER.name,
    };
    const request = requests[index];
    request.photos = [...request.photos, evidence];
    request.activities = [addActivity(request, 'Fotografia adicionada', `${type}: ${file.name}`), ...request.activities];
    return clone(request);
  },

  async removePhoto(id: string, photoId: string): Promise<MaintenanceRequest> {
    await wait();
    const index = requests.findIndex((request) => request.id === id);
    if (index < 0) throw new Error('Solicitação não encontrada.');
    requests[index].photos = requests[index].photos.filter((photo) => photo.id !== photoId);
    return clone(requests[index]);
  },

  async linkRelated(id: string, relatedId: string): Promise<MaintenanceRequest> {
    await wait();
    const index = requests.findIndex((request) => request.id === id);
    const relatedIndex = requests.findIndex((request) => request.id === relatedId);
    if (index < 0 || relatedIndex < 0) throw new Error('Solicitação relacionada não encontrada.');
    if (!requests[index].relatedRequestIds.includes(relatedId)) {
      requests[index].relatedRequestIds = [...requests[index].relatedRequestIds, relatedId];
      requests[relatedIndex].relatedRequestIds = [...requests[relatedIndex].relatedRequestIds, id];
      requests[index].activities = [addActivity(requests[index], 'Solicitação relacionada', `Vinculada à solicitação ${requests[relatedIndex].protocol}.`), ...requests[index].activities];
      requests[relatedIndex].activities = [addActivity(requests[relatedIndex], 'Solicitação relacionada', `Vinculada à solicitação ${requests[index].protocol}.`), ...requests[relatedIndex].activities];
    }
    return clone(requests[index]);
  },
};
