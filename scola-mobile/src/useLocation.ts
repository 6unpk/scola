import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

type Status = 'unknown' | 'denied' | 'locating' | 'ready' | 'error';
export type Coords = { latitude: number; longitude: number };

export function useLocation() {
  const [status, setStatus] = useState<Status>('unknown');
  const [label, setLabel] = useState('');
  const [coords, setCoords] = useState<Coords | null>(null);

  const locate = useCallback(async () => {
    setStatus('locating');
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = pos.coords;
      setCoords({ latitude, longitude });
      setStatus('ready');
      const geo = await Location.reverseGeocodeAsync({ latitude, longitude }).catch(() => []);
      const g = geo[0];
      if (g) setLabel([g.subregion ?? g.city ?? g.region, g.district].filter(Boolean).join(' '));
    } catch {
      setStatus('error');
    }
  }, []);

  const request = useCallback(async () => {
    const { status: s } = await Location.requestForegroundPermissionsAsync();
    if (s === 'granted') await locate();
    else setStatus('denied');
  }, [locate]);

  useEffect(() => {
    Location.getForegroundPermissionsAsync().then(({ status: s }) => {
      if (s === 'granted') locate();
      else setStatus('denied');
    });
  }, [locate]);

  return { status, label, coords, request, refresh: locate };
}
