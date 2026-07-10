import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskColor(risk: string): string {
  switch (risk) {
    case 'Low': return '#22C55E';
    case 'Moderate': return '#FACC15';
    case 'High': return '#F97316';
    case 'Critical': return '#EF4444';
    default: return '#3B82F6';
  }
}

export function getRiskBg(risk: string): string {
  switch (risk) {
    case 'Low': return 'bg-success/10 text-success border-success/20';
    case 'Moderate': return 'bg-warning/10 text-warning border-warning/20';
    case 'High': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
    case 'Critical': return 'bg-danger/10 text-danger border-danger/20';
    default: return 'bg-primary/10 text-primary border-primary/20';
  }
}

export function getHealthColor(score: number): string {
  if (score >= 80) return '#22C55E';
  if (score >= 60) return '#FACC15';
  if (score >= 40) return '#F97316';
  return '#EF4444';
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
