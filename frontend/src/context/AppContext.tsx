import React, { createContext, useContext, useState, useEffect } from 'react';
import { checkHealth } from '../services/api';

interface AppContextType {
  selectedDataset: string;
  setSelectedDataset: (id: string) => void;
  selectedEngine: string | null;
  setSelectedEngine: (id: string | null) => void;
  backendStatus: 'connected' | 'disconnected' | 'checking';
  modelStatus: 'loaded' | 'error' | 'checking';
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [selectedDataset, setSelectedDataset] = useState<string>('FD001');
  const [selectedEngine, setSelectedEngine] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [modelStatus, setModelStatus] = useState<'loaded' | 'error' | 'checking'>('checking');

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await checkHealth();
        if (res.status === 'ok') {
          setBackendStatus('connected');
          setModelStatus(res.modelLoaded ? 'loaded' : 'error');
        } else {
          setBackendStatus('connected');
          setModelStatus('error');
        }
      } catch (err) {
        setBackendStatus('disconnected');
        setModelStatus('error');
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{
      selectedDataset, setSelectedDataset,
      selectedEngine, setSelectedEngine,
      backendStatus, modelStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
