import { cn } from '@/lib/utils';

interface MiniLoaderProps {
  size?: 'sm' | 'md';
  text?: string;
  className?: string;
}

const MiniLoader = ({ size = 'sm', text, className }: MiniLoaderProps) => {
  return (
    <div className={cn('flex items-center justify-center gap-2', className)}>
      <span
        className={cn(
          'inline-block rounded-full border-2 border-primary border-t-transparent animate-spin',
          size === 'sm' ? 'h-4 w-4' : 'h-6 w-6'
        )}
      />
      {text && (
        <span className={cn('text-muted-foreground', size === 'sm' ? 'text-xs' : 'text-sm')}>
          {text}
        </span>
      )}
    </div>
  );
};

export default MiniLoader;
