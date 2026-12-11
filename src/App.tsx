import { useEffect, useReducer, useState } from 'react';
import './App.css';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTestButton } from './components/ErrorTestButton';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { WeatherResultSection } from './components/WeatherResultSection';
import { getErrorMessage } from './format';
import { locationsReducer } from './locationsReducer';
import type { SavedLocation, SearchRequest, SearchResult, Status } from './weatherTypes';
import { useLocalStorage } from './useLocalStorage';
import { findCity, getWeather } from './weatherApi';

export function App() {
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState('');

  const [stored, setStored] = useLocalStorage<SavedLocation[]>('saved-locations', []);
  const [locations, dispatch] = useReducer(locationsReducer, stored);

  useEffect(() => {
    setStored(locations);
  }, [locations, setStored]);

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
      } catch (err) {
        if (!ignore) {
          setError(getErrorMessage(err));
          setStatus('error');
        }
      }
    };
    load();

    return () => {
      ignore = true;
    };
  }, [request]);

  const resultId = result ? `${result.latitude},${result.longitude},${result.units}` : '';
  const isSaved = locations.some((item) => item.id === resultId);

  function handleSave() {
    if (result) {
      dispatch({
        type: 'add',
        location: { ...result, id: resultId, status: 'success' },
      });
    }
  }

  return (
    <ErrorBoundary>
      <main className="dashboard">
        <header className="dashboard-header">
          <div>
            <h1>Weather dashboard</h1>
            <p>Search current conditions and keep your saved places close.</p>
          </div>
        </header>
        <section className="search-panel" aria-label="City search">
          <div className="panel-heading">
            <p className="eyebrow">Start here</p>
            <h2>Find a city</h2>
          </div>
          <SearchBar
            loading={status === 'loading'}
            onSearch={(city, units) => setRequest({ city, units })}
          />
        </section>
        <div className={`dashboard-content${status === 'idle' ? ' dashboard-content--empty' : ''}`}>
          {status !== 'idle' && (
            <section className="current-panel" aria-label="Current weather">
              <WeatherResultSection
                status={status}
                error={error}
                result={result}
                isSaved={isSaved}
                onSave={handleSave}
              />
            </section>
          )}
          <section className="saved-panel" aria-labelledby="saved-locations-heading">
            <div className="panel-heading">
              <p className="eyebrow">Your places</p>
              <h2 id="saved-locations-heading">Saved locations</h2>
            </div>
            <SavedLocations locations={locations} dispatch={dispatch} />
          </section>
        </div>
        <footer className="dashboard-footer">
          <p>Weather data by Open-Meteo</p>
          <ErrorTestButton />
        </footer>
      </main>
    </ErrorBoundary>
  );
}

export default App;
