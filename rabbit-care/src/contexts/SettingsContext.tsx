import React, { createContext, useContext, useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { AppSettings } from '../types';
import { defaultSettings } from '../types';
import { useAuth } from './AuthContext';

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  loading: boolean;
}

const SettingsContext = createContext<SettingsContextType | null>(null);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('rabbit_settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getDoc(doc(db, 'users', user.uid, 'settings', 'app'))
      .then((snap) => {
        if (snap.exists()) {
          const data = { ...defaultSettings, ...snap.data() } as AppSettings;
          // Restore OpenAI key from localStorage (not stored in Firestore)
          const localKey = localStorage.getItem('openai_api_key') ?? '';
          setSettings({ ...data, openaiApiKey: localKey });
        }
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme',
      settings.theme === 'warm' ? '' : settings.theme
    );
  }, [settings.theme]);

  const updateSettings = async (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial };
    setSettings(next);
    localStorage.setItem('rabbit_settings', JSON.stringify(next));

    if (partial.openaiApiKey !== undefined) {
      localStorage.setItem('openai_api_key', partial.openaiApiKey);
    }

    if (user) {
      // Don't save API key to Firestore
      const { openaiApiKey: _, ...firestoreData } = next;
      await setDoc(doc(db, 'users', user.uid, 'settings', 'app'), firestoreData);
    }
  };

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
};
