import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import GlobalLoader from '@/components/GlobalLoader';

interface LoaderContextType {
  showLoader: () => void;
  hideLoader: () => void;
}

const LoaderContext = createContext<LoaderContextType | null>(null);

export function LoaderProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);

  const showLoader = useCallback(() => setCount(prev => prev + 1), []);
  const hideLoader = useCallback(() => setCount(prev => Math.max(0, prev - 1)), []);

  return (
    <LoaderContext.Provider value={{ showLoader, hideLoader }}>
      {children}
      <GlobalLoader visible={count > 0} />
    </LoaderContext.Provider>
  );
}

export function useLoader() {
  const ctx = useContext(LoaderContext);
  if (!ctx) throw new Error('useLoader must be used within LoaderProvider');
  return ctx;
}
