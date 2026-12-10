import type { LucideIcon } from 'lucide-react';

export function MetricCard({ label, value, helper, icon: Icon, tone = 'blue', onClick }: { label: string; value: number | string; helper?: string; icon: LucideIcon; tone?: 'blue' | 'navy' | 'amber' | 'green'; onClick?: () => void }) {
  const tones = {
    blue: 'bg-[#B0EEFC] text-[#005175] ring-[#7DE3F4]',
    navy: 'bg-[#B0EEFC] text-[#003057] ring-[#7DE3F4]',
    amber: 'bg-[#FFD61A]/25 text-[#974A07] ring-[#FFB81C]/50',
    green: 'bg-[#D3E952]/35 text-[#235C35] ring-[#93C742]/45',
  };
  const accents = { blue: 'bg-[#007DA5]', navy: 'bg-[#006184]', amber: 'bg-[#E66A1F]', green: 'bg-[#318D43]' };
  const surfaces = { blue: 'bg-[#B0EEFC]/25 border-[#7DE3F4]/55', navy: 'bg-[#B0EEFC]/15 border-[#7DE3F4]/45', amber: 'bg-[#FFD61A]/15 border-[#FFB81C]/45', green: 'bg-[#D3E952]/20 border-[#93C742]/35' };
  return (
    <button onClick={onClick} className={`group relative flex min-h-32 min-w-0 w-full items-start justify-between gap-2 overflow-hidden rounded-2xl border p-4 text-left shadow-[0_2px_7px_rgba(43,57,73,0.035)] transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:shadow-[0_9px_22px_rgba(43,57,73,0.08)] disabled:cursor-default disabled:hover:translate-y-0 sm:p-5 ${surfaces[tone]}`} disabled={!onClick}>
      <span className={`absolute inset-y-0 left-0 w-1 ${accents[tone]}`} />
      <span className="min-w-0">
        <span className="block break-words text-sm font-semibold leading-5 text-slate-500">{label}</span>
        <span className="mt-1.5 block text-[2rem] font-bold leading-none tracking-[-0.04em] text-black">{value}</span>
        {helper && <span className="mt-2 block break-words text-xs leading-4 text-slate-500">{helper}</span>}
      </span>
      <span className={`shrink-0 rounded-lg p-2.5 ring-1 ring-inset ${tones[tone]}`}><Icon size={20} strokeWidth={1.9} /></span>
    </button>
  );
}
