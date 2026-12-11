import type { LucideIcon } from 'lucide-react';

export function MetricCard({ label, value, helper, icon: Icon, tone = 'blue', onClick }: { label: string; value: number | string; helper?: string; icon: LucideIcon; tone?: 'blue' | 'navy' | 'amber' | 'green'; onClick?: () => void }) {
  const tones = {
    blue: 'bg-[#E7F8FB] text-[#0784A4]',
    navy: 'bg-[#E9F1F5] text-[#073B5B]',
    amber: 'bg-[#FFF5DD] text-[#C76A0A]',
    green: 'bg-[#ECF7E9] text-[#398847]',
  };

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className="group flex min-h-[128px] min-w-0 w-full flex-col rounded-2xl border border-[#DCE5EA] bg-white p-4 text-left shadow-[0_3px_12px_rgba(15,42,61,0.04)] transition-[border-color,box-shadow] hover:border-[#B9CCD6] hover:shadow-[0_6px_16px_rgba(15,42,61,0.07)] disabled:cursor-default sm:p-5"
    >
      <span className="flex w-full min-w-0 items-center justify-between gap-3">
        <span className="min-w-0 text-[13px] font-semibold leading-5 text-slate-500">{label}</span>
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tones[tone]}`}><Icon size={18} strokeWidth={2} /></span>
      </span>
      <span className="mt-2 text-[2rem] font-bold leading-none tracking-[-0.05em] text-slate-950">{value}</span>
      {helper && <span className="mt-auto pt-2 text-xs leading-4 text-slate-400">{helper}</span>}
    </button>
  );
}
