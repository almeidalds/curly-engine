import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  icon?: ReactNode;
  loading?: boolean;
}

export function Button({ variant = 'secondary', size = 'md', icon, loading, children, className = '', disabled, ...props }: ButtonProps) {
  const variants = {
    primary: 'bg-brand text-white hover:bg-brand-dark border-brand shadow-[0_1px_2px_rgba(0,79,113,0.22)]',
    secondary: 'bg-white text-[#53575B] hover:bg-[#EFEFE7] border-[#D0D3D3] shadow-[0_1px_1px_rgba(0,48,87,0.03)]',
    danger: 'bg-white text-red-700 hover:bg-red-50 border-red-200',
    ghost: 'bg-transparent text-[#676B6E] hover:bg-[#E0E2E2] border-transparent',
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg border font-semibold transition-[color,background-color,border-color,box-shadow] disabled:cursor-not-allowed disabled:opacity-55 ${
        size === 'sm' ? 'min-h-8 px-2.5 text-sm' : 'min-h-10 px-3.5 text-sm'
      } ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <LoaderCircle size={16} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}
