import { createPortal } from 'react-dom';

interface GlobalLoaderProps {
  visible: boolean;
}

const GlobalLoader = ({ visible }: GlobalLoaderProps) => {
  if (!visible) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background/95 backdrop-blur-md">
      <div className="animate-logo-pulse">
        <span className="text-3xl font-bold tracking-tight select-none animate-logo-glow inline-block">
          <span className="text-foreground">Websiy</span>
          <span className="text-primary">.</span>
        </span>
      </div>
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">Loading...</p>
    </div>,
    document.body
  );
};

export default GlobalLoader;
