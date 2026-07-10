import React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export default function GlassCard({ children, className, hover = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/5 p-5',
        hover && 'hover:border-white/10 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300',
        className
      )}
      style={{
        background: 'linear-gradient(135deg, rgba(11,17,32,0.9) 0%, rgba(5,8,22,0.95) 100%)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {children}
    </div>
  );
}
