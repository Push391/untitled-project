import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { VoiceAssistantModal } from '@/components/VoiceAssistantModal';

interface VoiceAssistantContextValue {
  openVoice: (seed?: string) => void;
  closeVoice: () => void;
  isOpen: boolean;
}

const VoiceAssistantContext = createContext<VoiceAssistantContextValue | null>(null);

export function VoiceAssistantProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [seed, setSeed] = useState<string | undefined>(undefined);

  const openVoice = useCallback((text?: string) => {
    setSeed(text);
    setIsOpen(true);
  }, []);

  const closeVoice = useCallback(() => {
    setIsOpen(false);
    setSeed(undefined);
  }, []);

  const value = useMemo(
    () => ({ openVoice, closeVoice, isOpen }),
    [openVoice, closeVoice, isOpen]
  );

  return (
    <VoiceAssistantContext.Provider value={value}>
      {children}
      <VoiceAssistantModal
        visible={isOpen}
        onClose={closeVoice}
        initialText={seed}
      />
    </VoiceAssistantContext.Provider>
  );
}

export function useVoiceAssistant(): VoiceAssistantContextValue {
  const ctx = useContext(VoiceAssistantContext);
  if (!ctx) throw new Error('useVoiceAssistant must be used inside VoiceAssistantProvider');
  return ctx;
}
