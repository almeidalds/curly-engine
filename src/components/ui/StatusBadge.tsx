import type { MaintenanceStatus } from '../../types';

const styles: Record<MaintenanceStatus, string> = {
  Novo: 'bg-[#B0EEFC]/40 text-[#005175] ring-[#7DE3F4] before:bg-[#007DA5]',
  'Em atendimento': 'bg-[#B0EEFC]/35 text-[#003057] ring-[#49CCE6] before:bg-[#006184]',
  Pendente: 'bg-[#FFD61A]/20 text-[#974A07] ring-[#FFB81C] before:bg-[#E66A1F]',
  Concluído: 'bg-[#D3E952]/25 text-[#235C35] ring-[#93C742] before:bg-[#318D43]',
};

export function StatusBadge({ status }: { status: MaintenanceStatus }) {
  return <span className={`before:content-[''] inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset before:h-1.5 before:w-1.5 before:rounded-full ${styles[status]}`}>{status}</span>;
}
