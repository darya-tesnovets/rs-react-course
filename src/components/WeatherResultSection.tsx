import { WeatherCard } from './WeatherCard';
import type { SearchResult, Status } from '../weatherTypes';

interface WeatherResultSectionProps {
  status: Status;
  error: string;
  result: SearchResult | null;
  isSaved: boolean;
  onSave: () => void;
}

export function WeatherResultSection({
  status,
  error,
  result,
  isSaved,
  onSave,
}: WeatherResultSectionProps) {
  if (status === 'idle') {
    return null;
  }

  return (
    <section className="current-panel" aria-label="Current weather">
      {status === 'loading' && <output className="status-message">Loading…</output>}
      {status === 'error' && (
        <p className="alert-message" role="alert">
          {error}
        </p>
      )}
      {status === 'success' && result && (
        <WeatherCard result={result} isSaved={isSaved} onSave={onSave} />
      )}
    </section>
  );
}
