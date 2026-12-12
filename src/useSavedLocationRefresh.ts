import { useEffect } from 'react';
import type { Dispatch } from 'react';
import { getErrorMessage } from './format';
import type { LocationsAction } from './locationsReducer';
import type { SavedLocation } from './weatherTypes';
import { getWeather } from './weatherApi';

export function useSavedLocationRefresh(
  location: SavedLocation,
  dispatch: Dispatch<LocationsAction>,
): void {
  const { id, latitude, longitude, status } = location;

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
}
