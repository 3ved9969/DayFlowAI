import { useContext } from 'react';
import { DayContext } from './DayContext';

export function useScheduler() {
  const ctx = useContext(DayContext);
  if (!ctx) throw new Error('useScheduler must be inside DayProvider');
  return ctx;
}
