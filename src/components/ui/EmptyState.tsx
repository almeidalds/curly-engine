import { ClipboardX } from 'lucide-react';

export function EmptyState({ title = 'Nenhum registro encontrado', description = 'Ajuste os filtros ou tente uma nova pesquisa.' }: { title?: string; description?: string }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-6 text-center">
      <span className="mb-3 rounded-full bg-slate-100 p-3 text-slate-500"><ClipboardX size={24} /></span>
      <h3 className="font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
    </div>
  );
}
