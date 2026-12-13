import { useEffect, useState } from 'react';
import { getConfiguredApiKey } from '../services/geminiService.js';
import {
  cacheVerifiedHelplines,
  getCachedVerifiedHelplines
} from '../utils/deterministicFirewall.js';

export function useEmergencyConnectivity(survivalMode) {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const hasApiKey = Boolean(getConfiguredApiKey().apiKey);

  useEffect(() => {
    cacheVerifiedHelplines();
    getCachedVerifiedHelplines();
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const connectivityState = survivalMode
    ? 'survival'
    : !isOnline || !hasApiKey
      ? 'limited'
      : 'connected';

  return { isOnline, connectivityState };
}
