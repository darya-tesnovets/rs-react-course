import { useEffect } from 'react';
import type { Dispatch } from 'react';
import { getErrorMessage } from '../format';
import type { LocationsAction } from '../locationsReducer';
import type { SavedLocation } from '../weatherTypes';
import { formatTemp } from '../weatherFormat';
import { getWeather } from '../weatherApi';

interface SavedItemProps {
  location: SavedLocation;
  dispatch: Dispatch<LocationsAction>;
}

function SavedItem({ location, dispatch }: SavedItemProps) {
  const { id, name, latitude, longitude, units, weather, status, error } = location;

  useEffect(() => {
    if (status !== 'loading') return;

    let ignore = false;

    getWeather(latitude, longitude)
      .then((freshWeather) => {
        if (!ignore) {
          dispatch({ type: 'fetchSuccess', id, weather: freshWeather });
        }
      })
      .catch((requestError: unknown) => {
        if (!ignore) {
          dispatch({ type: 'fetchError', id, error: getErrorMessage(requestError) });
        }
      });

    return () => {
      ignore = true;
    };
  }, [status, id, latitude, longitude, dispatch]);

  return (
    <li className="saved-list__item">
      <strong className="saved-list__name">{name}</strong>
      {weather && <p className="saved-list__temperature">{formatTemp(weather.tempC, units)}</p>}
      {status === 'loading' && <output className="saved-list__status">Refreshing…</output>}
      {status === 'error' && (
        <p className="alert-message" role="alert">
          {error}
        </p>
      )}
      <button
        className="button button--quiet"
        type="button"
        aria-label={`Refetch ${name}`}
        disabled={status === 'loading'}
        onClick={() => dispatch({ type: 'fetchStart', id })}
      >
        Refetch
      </button>
      <button
        className="button button--quiet"
        type="button"
        aria-label={`Remove ${name}`}
        onClick={() => dispatch({ type: 'remove', id })}
      >
        Remove
      </button>
    </li>
  );
}

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<LocationsAction>;
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  if (locations.length === 0) {
    return <p className="empty-state">No saved locations yet</p>;
  }

  return (
    <ul className="saved-list">
      {locations.map((location) => (
        <SavedItem key={location.id} location={location} dispatch={dispatch} />
      ))}
    </ul>
  );
}
