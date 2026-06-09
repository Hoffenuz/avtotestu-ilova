import React, { createContext, ReactNode, useContext, useState } from "react";

type Settings = {
  dark: boolean;
  soundEnabled: boolean;
  toggleDark: () => void;
  toggleSound: () => void;
};

const SettingsContext = createContext<Settings | undefined>(undefined);

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [dark, setDark] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const toggleDark = () => setDark((s) => !s);
  const toggleSound = () => setSoundEnabled((s) => !s);

  return (
    <SettingsContext.Provider
      value={{ dark, soundEnabled, toggleDark, toggleSound }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within SettingsProvider");
  return ctx;
};

