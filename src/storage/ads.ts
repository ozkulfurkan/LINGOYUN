import { EMPTY_AD_LOG, parseAdLog, type AdLog } from '@/features/ads';

import { storage } from './storage';

const KEY = 'ads.v1';

export function loadAdLog(): AdLog {
  const raw = storage.getString(KEY);
  if (raw === undefined) return EMPTY_AD_LOG;
  try {
    return parseAdLog(JSON.parse(raw));
  } catch {
    return EMPTY_AD_LOG;
  }
}

export function saveAdLog(log: AdLog): void {
  storage.set(KEY, JSON.stringify(log));
}
