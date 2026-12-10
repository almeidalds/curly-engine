import { useCallback, useEffect, useState } from 'react';
import { maintenanceService } from '../services/maintenanceService';
import type { EvidenceType, MaintenanceRequest, MaintenanceStatus } from '../types';

export interface ToastState {
  kind: 'success' | 'error';
  message: string;
}

export const useMaintenance = () => {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const load = useCallback(async (refresh = false) => {
    setLoading(true);
    try {
      const data = refresh ? await maintenanceService.refresh() : await maintenanceService.list();
      setRequests(data);
      if (refresh) setToast({ kind: 'success', message: 'Dados atualizados com sucesso.' });
    } catch {
      setToast({ kind: 'error', message: 'Não foi possível carregar os dados.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const replace = (updated: MaintenanceRequest) =>
    setRequests((current) => current.map((request) => (request.id === updated.id ? updated : request)));

  const run = async (operation: () => Promise<MaintenanceRequest>, message: string) => {
    if (saving) return undefined;
    setSaving(true);
    try {
      const updated = await operation();
      replace(updated);
      setToast({ kind: 'success', message });
      return updated;
    } catch (error) {
      setToast({ kind: 'error', message: error instanceof Error ? error.message : 'Não foi possível salvar.' });
      return undefined;
    } finally {
      setSaving(false);
    }
  };

  const transition = (
    id: string,
    status: MaintenanceStatus,
    payload?: { assignee?: string; pendingReason?: string; serviceDescription?: string; notes?: string; justification?: string },
  ) => run(() => maintenanceService.transition(id, status, payload), 'Status atualizado com sucesso.');

  const saveNotes = (id: string, notes: string) =>
    run(() => maintenanceService.addNote(id, notes), 'Observações salvas.');

  const addPhoto = (id: string, file: File, type: EvidenceType, description: string) =>
    run(() => maintenanceService.addPhoto(id, file, type, description), 'Fotografia adicionada.');

  const removePhoto = (id: string, photoId: string) =>
    run(() => maintenanceService.removePhoto(id, photoId), 'Fotografia removida.');

  const linkRelated = async (id: string, relatedId: string) => {
    const updated = await run(() => maintenanceService.linkRelated(id, relatedId), 'Solicitações vinculadas com sucesso.');
    if (updated) {
      setRequests((current) => current.map((request) => request.id === relatedId
        ? { ...request, relatedRequestIds: request.relatedRequestIds.includes(id) ? request.relatedRequestIds : [...request.relatedRequestIds, id] }
        : request));
    }
    return updated;
  };

  return {
    requests,
    loading,
    saving,
    toast,
    setToast,
    refresh: () => load(true),
    transition,
    saveNotes,
    addPhoto,
    removePhoto,
    linkRelated,
  };
};
