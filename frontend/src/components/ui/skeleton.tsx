import { cn } from '@/utils/formatters';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded bg-muted/80', className)} />;
}
