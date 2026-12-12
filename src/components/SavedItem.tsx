import type { Dispatch } from 'react';
import type { LocationsAction } from '../locationsReducer';
import type { SavedLocation } from '../weatherTypes';
import { formatTemp } from '../weatherFormat';
import { useSavedLocationRefresh } from '../useSavedLocationRefresh';

interface SavedItemProps {
  location: SavedLocation;
  dispatch: Dispatch<LocationsAction>;
}

export function SavedItem({ location, dispatch }: SavedItemProps) {
  const { id, name, units, weather, status, error } = location;

  useSavedLocationRefresh(location, dispatch);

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
