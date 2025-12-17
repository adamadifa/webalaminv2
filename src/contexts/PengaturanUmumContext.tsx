import React, { createContext, useContext, ReactNode } from 'react';
import { usePengaturanUmum } from '@/hooks/usePengaturanUmum';
import { PengaturanUmum } from '@/api/types';

interface PengaturanUmumContextType {
  pengaturan: PengaturanUmum | null;
  loading: boolean;
  error: string | null;
}

const PengaturanUmumContext = createContext<PengaturanUmumContextType | undefined>(undefined);

export const PengaturanUmumProvider = ({ children }: { children: ReactNode }) => {
  const { pengaturan, loading, error } = usePengaturanUmum();

  return (
    <PengaturanUmumContext.Provider value={{ pengaturan, loading, error }}>
      {children}
    </PengaturanUmumContext.Provider>
  );
};

export const usePengaturanUmumContext = () => {
  const context = useContext(PengaturanUmumContext);
  if (context === undefined) {
    throw new Error('usePengaturanUmumContext must be used within a PengaturanUmumProvider');
  }
  return context;
};


