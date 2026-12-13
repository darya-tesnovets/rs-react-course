import { useEffect, useReducer, useState } from 'react';
import './App.css';
import { DashboardFooter } from './components/DashboardFooter';
import { DashboardHeader } from './components/DashboardHeader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SearchPanel } from './components/SearchPanel';
import { SavedLocationsPanel } from './components/SavedLocationsPanel';
import { WeatherResultSection } from './components/WeatherResultSection';
import { locationsReducer } from './locationsReducer';
import type { SavedLocation, SearchRequest } from './weatherTypes';
import { useLocalStorage } from './useLocalStorage';
import { useWeatherSearch } from './useWeatherSearch';

export function App() {
  const [request, setRequest] = useState<SearchRequest | null>(null);
  const { status, result, error } = useWeatherSearch(request);

  const [stored, setStored] = useLocalStorage<SavedLocation[]>('saved-locations', []);
  const [locations, dispatch] = useReducer(locationsReducer, stored);

  useEffect(() => {
    setStored(locations);
  }, [locations, setStored]);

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
        <DashboardHeader />
        <SearchPanel
          loading={status === 'loading'}
          onSearch={(city, units) => setRequest({ city, units })}
        />
        <div className={`dashboard-content${status === 'idle' ? ' dashboard-content--empty' : ''}`}>
          <WeatherResultSection
            status={status}
            error={error}
            result={result}
            isSaved={isSaved}
            onSave={handleSave}
          />
          <SavedLocationsPanel locations={locations} dispatch={dispatch} />
        </div>
        <DashboardFooter />
      </main>
    </ErrorBoundary>
  );
}

export default App;
