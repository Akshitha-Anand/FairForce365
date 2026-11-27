import React from 'react';
import { cn } from '../../utils/helpers';

// ─── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}
export function Button({ variant = 'primary', size = 'md', loading, icon, children, className, disabled, ...props }: ButtonProps) {
  const variantClass = {
    primary: 'btn-primary', secondary: 'btn-secondary', ghost: 'btn-ghost',
    danger: 'btn-danger', success: 'btn-success',
  }[variant];
  const sizeClass = { sm: 'btn-sm', md: '', lg: 'btn-lg' }[size];
  return (
    <button className={cn(variantClass, sizeClass, className)} disabled={disabled || loading} {...props}>
      {loading ? <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : icon}
      {children}
    </button>
  );
}

// ─── Input ───────────────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  description?: string;
}
export function Input({ label, error, icon, description, className, id, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && <label htmlFor={id} className="label">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>}
        <input id={id} className={cn('input', icon && 'pl-9', error && 'border-red-400 focus:border-red-400 focus:ring-red-400', className)} {...props} />
      </div>
      {description && <p className="mt-1 text-xs text-slate-400">{description}</p>}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── Select ──────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}
export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  return (
    <div className="w-full">
      {label && <label htmlFor={id} className="label">{label}</label>}
      <select id={id} className={cn('input bg-white', error && 'border-red-400', className)} {...props}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── Textarea ─────────────────────────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}
export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  return (
    <div className="w-full">
      {label && <label htmlFor={id} className="label">{label}</label>}
      <textarea id={id} className={cn('input resize-none', error && 'border-red-400', className)} {...props} />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card p-5', className)} {...props}>{children}</div>;
}

// ─── Badge ────────────────────────────────────────────────────────────────────
interface BadgeProps { variant?: string; children: React.ReactNode; className?: string; }
export function Badge({ variant = 'badge-gray', children, className }: BadgeProps) {
  return <span className={cn(variant, className)}>{children}</span>;
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
import { getInitials, getAvatarColor } from '../../utils/helpers';
interface AvatarProps { name: string; size?: 'sm' | 'md' | 'lg'; className?: string; }
export function Avatar({ name, size = 'md', className }: AvatarProps) {
  const bg = getAvatarColor(name);
  const sizeClass = { sm: 'h-7 w-7 text-xs', md: 'h-9 w-9 text-sm', lg: 'h-12 w-12 text-base' }[size];
  return (
    <div className={cn('rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0', sizeClass, className)} style={{ backgroundColor: bg }}>
      {getInitials(name)}
    </div>
  );
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  title: string; value: string | number; subtitle?: string;
  icon?: React.ReactNode; iconColor?: string; trend?: { value: string; positive: boolean };
  className?: string;
}
export function StatCard({ title, value, subtitle, icon, iconColor = 'bg-primary-50 text-primary-600', trend, className }: StatCardProps) {
  return (
    <div className={cn('card p-5', className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
          {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
          {trend && (
            <div className={cn('mt-1.5 flex items-center gap-1 text-xs font-medium', trend.positive ? 'text-green-600' : 'text-red-500')}>
              <span>{trend.positive ? '↑' : '↓'}</span>
              <span>{trend.value}</span>
            </div>
          )}
        </div>
        {icon && <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ml-3', iconColor)}>{icon}</div>}
      </div>
    </div>
  );
}

// ─── ProgressBar ──────────────────────────────────────────────────────────────
interface ProgressBarProps { value: number; max?: number; color?: string; className?: string; showLabel?: boolean; }
export function ProgressBar({ value, max = 100, color = 'bg-primary-500', className, showLabel }: ProgressBarProps) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={cn('h-full rounded-full transition-all duration-500', color)} style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      {showLabel && <span className="text-xs text-slate-500 w-8 text-right">{pct}%</span>}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
interface ModalProps { isOpen: boolean; onClose: () => void; title?: string; children: React.ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl'; }
export function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const sizeClass = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative w-full bg-white rounded-2xl shadow-modal animate-fade-in overflow-hidden', sizeClass)}>
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
            <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg" aria-label="Close modal">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        )}
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
interface EmptyStateProps { icon?: React.ReactNode; title: string; description?: string; action?: React.ReactNode; }
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="h-14 w-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">{icon}</div>}
      <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-500 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── LoadingState ─────────────────────────────────────────────────────────────
export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="h-8 w-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin mb-3" />
      <p className="text-sm text-slate-500">{message}</p>
    </div>
  );
}

// ─── ErrorState ──────────────────────────────────────────────────────────────
export function ErrorState({ message = 'Something went wrong.', onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="h-14 w-14 rounded-full bg-red-50 flex items-center justify-center text-red-500 mb-4 text-2xl">!</div>
      <h3 className="text-sm font-semibold text-slate-700">Error</h3>
      <p className="mt-1 text-sm text-slate-500 max-w-xs">{message}</p>
      {onRetry && <button className="btn-secondary btn-sm mt-4" onClick={onRetry}>Try again</button>}
    </div>
  );
}

// ─── Pagination ───────────────────────────────────────────────────────────────
interface PaginationProps { current: number; total: number; pageSize?: number; onChange: (page: number) => void; }
export function Pagination({ current, total, pageSize = 10, onChange }: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-1 py-3">
      <p className="text-xs text-slate-500">Showing {(current - 1) * pageSize + 1}–{Math.min(current * pageSize, total)} of {total}</p>
      <div className="flex items-center gap-1">
        <button disabled={current === 1} onClick={() => onChange(current - 1)} className="btn-ghost btn-sm disabled:opacity-40">← Prev</button>
        {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
          const page = i + 1;
          return (
            <button key={page} onClick={() => onChange(page)} className={cn('btn btn-sm w-8 h-8 p-0', current === page ? 'btn-primary' : 'btn-ghost')}>{page}</button>
          );
        })}
        <button disabled={current === totalPages} onClick={() => onChange(current + 1)} className="btn-ghost btn-sm disabled:opacity-40">Next →</button>
      </div>
    </div>
  );
}

// ─── ConfirmationDialog ───────────────────────────────────────────────────────
interface ConfirmationDialogProps {
  isOpen: boolean; onClose: () => void; onConfirm: () => void;
  title: string; message: string; confirmText?: string; variant?: 'danger' | 'primary';
}
export function ConfirmationDialog({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger' }: ConfirmationDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="text-center">
        <div className={cn('h-12 w-12 rounded-full mx-auto mb-3 flex items-center justify-center text-xl', variant === 'danger' ? 'bg-red-50 text-red-600' : 'bg-primary-50 text-primary-600')}>⚠</div>
        <h3 className="text-base font-semibold text-slate-900 mb-1">{title}</h3>
        <p className="text-sm text-slate-500 mb-5">{message}</p>
        <div className="flex gap-3 justify-center">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant={variant} onClick={onConfirm}>{confirmText}</Button>
        </div>
      </div>
    </Modal>
  );
}

// ─── Tabs ─────────────────────────────────────────────────────────────────────
interface Tab { id: string; label: string; count?: number; }
interface TabsProps { tabs: Tab[]; active: string; onChange: (id: string) => void; }
export function Tabs({ tabs, active, onChange }: TabsProps) {
  return (
    <div className="flex gap-0.5 p-1 bg-slate-100 rounded-lg w-fit">
      {tabs.map(tab => (
        <button key={tab.id} onClick={() => onChange(tab.id)} className={cn('px-3.5 py-1.5 text-sm font-medium rounded-md transition-all duration-150', active === tab.id ? 'bg-white text-slate-900 shadow-card' : 'text-slate-500 hover:text-slate-700')}>
          {tab.label}
          {tab.count !== undefined && (
            <span className={cn('ml-1.5 px-1.5 py-0.5 text-xs rounded-full', active === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-slate-200 text-slate-600')}>{tab.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// ─── SearchInput ──────────────────────────────────────────────────────────────
interface SearchInputProps { value: string; onChange: (v: string) => void; placeholder?: string; className?: string; }
export function SearchInput({ value, onChange, placeholder = 'Search...', className }: SearchInputProps) {
  return (
    <div className={cn('relative', className)}>
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
      <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="input pl-9 pr-9" />
      {value && <button onClick={() => onChange('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">×</button>}
    </div>
  );
}

// ─── FairnessBar ──────────────────────────────────────────────────────────────
import { getFairnessBarColor, getFairnessColor } from '../../utils/helpers';
interface FairnessBarProps { score: number; label?: string; showScore?: boolean; }
export function FairnessBar({ score, label, showScore = true }: FairnessBarProps) {
  return (
    <div className="space-y-1">
      {(label || showScore) && (
        <div className="flex justify-between text-xs">
          {label && <span className="text-slate-500">{label}</span>}
          {showScore && <span className={cn('font-semibold', getFairnessColor(score))}>{score}</span>}
        </div>
      )}
      <ProgressBar value={score} max={100} color={getFairnessBarColor(score)} />
    </div>
  );
}

// ─── AlertBanner ──────────────────────────────────────────────────────────────
interface AlertBannerProps { type?: 'warning' | 'error' | 'success' | 'info'; title: string; message?: string; onDismiss?: () => void; }
export function AlertBanner({ type = 'warning', title, message, onDismiss }: AlertBannerProps) {
  const styles = {
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    error:   'bg-red-50 border-red-200 text-red-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    info:    'bg-blue-50 border-blue-200 text-blue-800',
  };
  const icons = { warning: '⚠', error: '✕', success: '✓', info: 'ℹ' };
  return (
    <div className={cn('flex items-start gap-3 p-3.5 rounded-lg border text-sm', styles[type])}>
      <span className="mt-0.5 flex-shrink-0 font-bold">{icons[type]}</span>
      <div className="flex-1 min-w-0">
        <span className="font-semibold">{title}</span>
        {message && <p className="mt-0.5 opacity-80">{message}</p>}
      </div>
      {onDismiss && <button onClick={onDismiss} className="flex-shrink-0 opacity-60 hover:opacity-100">×</button>}
    </div>
  );
}

// ─── Checkbox ────────────────────────────────────────────────────────────────
interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  description?: string;
  onChange?: (v: boolean | any) => void;
}
export function Checkbox({ label, checked = false, onChange, id, description, ...props }: CheckboxProps) {
  const htmlId = id || label.toLowerCase().replace(/\s+/g, '-');
  return (
    <label htmlFor={htmlId} className="flex items-start gap-3 cursor-pointer group">
      <div className={cn('mt-0.5 h-4 w-4 flex-shrink-0 rounded border-2 flex items-center justify-center transition-colors', checked ? 'bg-primary-600 border-primary-600' : 'border-slate-300 group-hover:border-primary-400')}>
        {checked && <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
      </div>
      <input type="checkbox" id={htmlId} checked={checked} onChange={e => { if (typeof onChange === 'function') { try { onChange(e.target.checked); } catch { onChange(e); } } }} className="sr-only" {...props} />
      <div>
        <span className="text-sm font-medium text-slate-700">{label}</span>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
    </label>
  );
}

// ─── SectionHeader ───────────────────────────────────────────────────────────
interface SectionHeaderProps { title: string; subtitle?: string; action?: React.ReactNode; className?: string; }
export function SectionHeader({ title, subtitle, action, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div>
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
