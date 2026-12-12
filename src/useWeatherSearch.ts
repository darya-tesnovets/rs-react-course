import { useEffect, useState } from 'react';
import { getErrorMessage } from './format';
import type { SearchRequest, SearchResult, Status } from './weatherTypes';
import { findCity, getWeather } from './weatherApi';

export function useWeatherSearch(request: SearchRequest | null) {
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!request) {
      return;
    }

    let ignore = false;

    const load = async () => {
      setStatus('loading');
      try {
        const city = await findCity(request.city);
        const weather = await getWeather(city.latitude, city.longitude);
        if (!ignore) {
          setResult({ ...city, units: request.units, weather });
          setStatus('success');
        }
      } catch (requestError: unknown) {
        if (!ignore) {
          setError(getErrorMessage(requestError));
          setStatus('error');
        }
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, [request]);

  return { status, result, error };
}
