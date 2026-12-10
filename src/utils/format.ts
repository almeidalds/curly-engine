import type { MaintenanceRequest } from '../types';

export const formatDate = (value?: string, withTime = false) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(new Date(value));
};

export const formatDuration = (start?: string, end?: string) => {
  if (!start || !end) return '—';
  const minutes = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}min` : `${hours}h`;
};

export const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const matchesSearch = (request: MaintenanceRequest, term: string) => {
  if (!term.trim()) return true;
  const haystack = [
    request.protocol,
    request.room,
    request.missionaryName,
    request.missionaryId,
    request.verifiedEmail,
    request.category,
    request.description,
    request.assignee ?? '',
  ].join(' ');
  return normalize(haystack).includes(normalize(term));
};

export const truncate = (value: string, size = 70) => (value.length > size ? `${value.slice(0, size).trim()}…` : value);
