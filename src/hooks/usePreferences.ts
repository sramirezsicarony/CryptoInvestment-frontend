import { useContext } from 'react';
import { PreferencesContext, type PreferencesValue } from '../context/preferences';

export function usePreferences(): PreferencesValue {
  const context = useContext(PreferencesContext);
  if (!context) throw new Error('usePreferences debe usarse dentro de <PreferencesProvider>');
  return context;
}
