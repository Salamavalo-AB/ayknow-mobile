import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { initAuth, onAuthStateChanged } from '../services/authService';
import type { PlayerRole } from '../types/player';

interface PlayerContextValue {
  uid: string | null;
  displayName: string | null;
  role: PlayerRole;
  isAuthReady: boolean;
  setDisplayName: (name: string) => void;
  setRole: (role: PlayerRole) => void;
}

const PlayerContext = createContext<PlayerContextValue | undefined>(undefined);

export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [uid, setUid] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [role, setRole] = useState<PlayerRole>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((newUid) => {
      setUid(newUid);
      setIsAuthReady(true);
    });

    initAuth().catch((err) => {
      console.error('[PlayerContext] Auth init failed:', err);
      setIsAuthReady(true);
    });

    return unsubscribe;
  }, []);

  const handleSetDisplayName = useCallback((name: string) => {
    setDisplayName(name);
  }, []);

  const handleSetRole = useCallback((newRole: PlayerRole) => {
    setRole(newRole);
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        uid,
        displayName,
        role,
        isAuthReady,
        setDisplayName: handleSetDisplayName,
        setRole: handleSetRole,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = (): PlayerContextValue => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
