import type { Activity, MaintenanceRequest, PhotoEvidence } from '../types';

const svgPhoto = (label: string, tone: string) =>
  `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="${tone}"/><rect x="90" y="85" width="720" height="430" rx="12" fill="#ffffff" opacity=".92"/><path d="M150 430l160-145 120 95 105-80 215 165H150z" fill="#b8c4ca"/><circle cx="655" cy="200" r="55" fill="#d8aa45"/><text x="450" y="535" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="30" fill="#334155">${label} · demonstração</text></svg>`)}`;

const activity = (
  requestId: string,
  type: string,
  description: string,
  timestamp: string,
  performedBy = 'Sistema de demonstração',
): Activity => ({
  id: `act-${requestId}-${timestamp}`,
  requestId,
  type,
  description,
  timestamp,
  performedBy,
});

const photo = (
  requestId: string,
  label: string,
  type: PhotoEvidence['type'],
  createdAt: string,
  tone = '#dce9ed',
): PhotoEvidence => ({
  id: `photo-${requestId}-${type}`,
  requestId,
  url: svgPhoto(label, tone),
  fileName: `${requestId}-${type.toLowerCase().replaceAll(' ', '-')}.svg`,
  type,
  description: label,
  createdAt,
  createdBy: 'Alex Ferreira',
});

const base = (
  id: string,
  protocol: string,
  room: string,
  floor: string,
  category: string,
  description: string,
  openedAt: string,
  missionaryIndex: number,
): MaintenanceRequest => ({
  id,
  protocol,
  missionaryName: `Missionário Demonstração ${String(missionaryIndex).padStart(2, '0')}`,
  missionaryId: `DEMO-${String(8200 + missionaryIndex)}`,
  verifiedEmail: `usuario.demo${missionaryIndex}@example.invalid`,
  room,
  floor,
  category,
  description,
  status: 'Novo',
  openedAt,
  relatedRequestIds: [],
  photos: [],
  activities: [activity(id, 'Solicitação recebida', 'Solicitação recebida da fonte externa.', openedAt)],
});

const requests: MaintenanceRequest[] = [
  {
    ...base('req-001', 'MT-2026-0128', 'A-204', '2º andar', 'Ar-condicionado', 'O aparelho liga, mas não está refrigerando o quarto. O fluxo de ar parece mais fraco desde ontem.', '2026-12-10T08:15:00-03:00', 1),
    relatedRequestIds: ['req-010'],
  },
  {
    ...base('req-002', 'MT-2026-0127', 'B-117', '1º andar', 'Iluminação', 'A lâmpada principal próxima à entrada está queimada.', '2026-12-09T18:42:00-03:00', 2),
    status: 'Em atendimento',
    assignee: 'Bruno Santos',
    startedAt: '2026-12-10T07:50:00-03:00',
    notes: 'Luminária verificada. Separando material adequado.',
    activities: [
      activity('req-002', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-09T18:42:00-03:00'),
      activity('req-002', 'Atendimento iniciado', 'Responsável definido e atendimento iniciado.', '2026-12-10T07:50:00-03:00', 'Bruno Santos'),
    ],
  },
  {
    ...base('req-003', 'MT-2026-0126', 'C-305', '3º andar', 'Chuveiro', 'O chuveiro está sem água quente, mesmo após aguardar alguns minutos.', '2026-12-09T16:10:00-03:00', 3),
    status: 'Pendente',
    assignee: 'Camila Rocha',
    startedAt: '2026-12-09T17:05:00-03:00',
    pendingReason: 'Aguardando peça de reposição',
    notes: 'Resistência incompatível com o modelo em estoque.',
    photos: [photo('req-003', 'Chuveiro antes do reparo', 'Antes da manutenção', '2026-12-09T17:20:00-03:00')],
    activities: [
      activity('req-003', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-09T16:10:00-03:00'),
      activity('req-003', 'Atendimento iniciado', 'Atendimento iniciado.', '2026-12-09T17:05:00-03:00', 'Camila Rocha'),
      activity('req-003', 'Solicitação marcada como pendente', 'Aguardando peça de reposição.', '2026-12-09T17:32:00-03:00', 'Camila Rocha'),
    ],
  },
  {
    ...base('req-004', 'MT-2026-0125', 'A-210', '2º andar', 'Banheiro', 'Há um vazamento constante sob a pia do banheiro e o piso está ficando molhado.', '2026-12-09T13:25:00-03:00', 4),
    status: 'Em atendimento',
    assignee: 'Diego Martins',
    startedAt: '2026-12-09T14:00:00-03:00',
    photos: [photo('req-004', 'Vazamento sob a pia', 'Antes da manutenção', '2026-12-09T14:08:00-03:00', '#dbe7ea')],
    activities: [
      activity('req-004', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-09T13:25:00-03:00'),
      activity('req-004', 'Atendimento iniciado', 'Atendimento iniciado.', '2026-12-09T14:00:00-03:00', 'Diego Martins'),
    ],
  },
  {
    ...base('req-005', 'MT-2026-0124', 'B-118', '1º andar', 'Portas e fechaduras', 'A fechadura da porta gira em falso e a porta não trava corretamente.', '2026-12-08T20:32:00-03:00', 5),
  },
  {
    ...base('req-006', 'MT-2026-0123', 'C-302', '3º andar', 'Janelas', 'A janela do lado direito não fecha completamente e bate com o vento.', '2026-12-08T15:40:00-03:00', 6),
    status: 'Pendente',
    assignee: 'Alex Ferreira',
    startedAt: '2026-12-08T16:12:00-03:00',
    pendingReason: 'Necessário acesso externo com equipamento apropriado',
    activities: [
      activity('req-006', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-08T15:40:00-03:00'),
      activity('req-006', 'Solicitação marcada como pendente', 'Necessário acesso externo com equipamento apropriado.', '2026-12-08T16:35:00-03:00', 'Alex Ferreira'),
    ],
  },
  {
    ...base('req-007', 'MT-2026-0122', 'A-208', '2º andar', 'Camas e beliches', 'A estrutura da cama superior está com uma travessa solta e faz barulho ao se movimentar.', '2026-12-08T10:18:00-03:00', 7),
    status: 'Em atendimento',
    assignee: 'Bruno Santos',
    startedAt: '2026-12-08T10:55:00-03:00',
    activities: [
      activity('req-007', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-08T10:18:00-03:00'),
      activity('req-007', 'Atendimento iniciado', 'Atendimento iniciado.', '2026-12-08T10:55:00-03:00', 'Bruno Santos'),
    ],
  },
  {
    ...base('req-008', 'MT-2026-0121', 'B-112', '1º andar', 'Instalações elétricas', 'A tomada ao lado do armário não está funcionando.', '2026-12-07T14:22:00-03:00', 8),
  },
  {
    ...base('req-009', 'MT-2026-0120', 'C-309', '3º andar', 'Armários', 'A dobradiça da porta esquerda do armário quebrou e a porta está apoiada no piso.', '2026-12-07T11:05:00-03:00', 9),
    status: 'Concluído',
    assignee: 'Camila Rocha',
    startedAt: '2026-12-07T13:10:00-03:00',
    completedAt: '2026-12-07T15:48:00-03:00',
    serviceDescription: 'Dobradiça substituída e portas realinhadas. Fixações revisadas.',
    photos: [
      photo('req-009', 'Armário antes do reparo', 'Antes da manutenção', '2026-12-07T13:15:00-03:00', '#e5e2dc'),
      photo('req-009', 'Armário após o reparo', 'Depois da manutenção', '2026-12-07T15:45:00-03:00', '#dce8dc'),
    ],
    activities: [
      activity('req-009', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-07T11:05:00-03:00'),
      activity('req-009', 'Atendimento iniciado', 'Atendimento iniciado.', '2026-12-07T13:10:00-03:00', 'Camila Rocha'),
      activity('req-009', 'Manutenção concluída', 'Dobradiça substituída e portas realinhadas.', '2026-12-07T15:48:00-03:00', 'Camila Rocha'),
    ],
  },
  {
    ...base('req-010', 'MT-2026-0119', 'A-204', '2º andar', 'Ar-condicionado', 'O ar-condicionado do quarto está fazendo ruído e demora para resfriar.', '2026-12-06T19:05:00-03:00', 10),
    status: 'Em atendimento',
    assignee: 'Diego Martins',
    startedAt: '2026-12-07T08:20:00-03:00',
    relatedRequestIds: ['req-001'],
    activities: [
      activity('req-010', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-06T19:05:00-03:00'),
      activity('req-010', 'Atendimento iniciado', 'Atendimento iniciado.', '2026-12-07T08:20:00-03:00', 'Diego Martins'),
    ],
  },
  {
    ...base('req-011', 'MT-2026-0118', 'B-114', '1º andar', 'Iluminação', 'A iluminação do banheiro oscila e apaga após alguns minutos.', '2026-12-05T09:32:00-03:00', 11),
    status: 'Concluído',
    assignee: 'Alex Ferreira',
    startedAt: '2026-12-05T10:05:00-03:00',
    completedAt: '2026-12-05T11:22:00-03:00',
    serviceDescription: 'Driver da luminária substituído e circuito testado.',
    activities: [
      activity('req-011', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-05T09:32:00-03:00'),
      activity('req-011', 'Manutenção concluída', 'Driver substituído e circuito testado.', '2026-12-05T11:22:00-03:00', 'Alex Ferreira'),
    ],
  },
  {
    ...base('req-012', 'MT-2026-0117', 'A-201', '2º andar', 'Instalações hidráulicas', 'A descarga está com pouca pressão e continua liberando água depois do uso.', '2026-12-04T17:18:00-03:00', 12),
    status: 'Concluído',
    assignee: 'Diego Martins',
    startedAt: '2026-12-05T08:00:00-03:00',
    completedAt: '2026-12-05T09:15:00-03:00',
    serviceDescription: 'Mecanismo interno regulado e vedação substituída.',
    activities: [
      activity('req-012', 'Solicitação recebida', 'Solicitação recebida da fonte externa.', '2026-12-04T17:18:00-03:00'),
      activity('req-012', 'Manutenção concluída', 'Mecanismo regulado e vedação substituída.', '2026-12-05T09:15:00-03:00', 'Diego Martins'),
    ],
  },
];

export const MOCK_REQUESTS = requests;
