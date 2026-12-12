import type { Dispatch } from 'react';
import type { LocationsAction } from '../locationsReducer';
import type { SavedLocation } from '../weatherTypes';
import { SavedItem } from './SavedItem';

interface SavedLocationsPanelProps {
  locations: SavedLocation[];
  dispatch: Dispatch<LocationsAction>;
}

export function SavedLocationsPanel({ locations, dispatch }: SavedLocationsPanelProps) {
  return (
    <section className="saved-panel" aria-labelledby="saved-locations-heading">
      <div className="panel-heading">
        <p className="eyebrow">Your places</p>
        <h2 id="saved-locations-heading">Saved locations</h2>
      </div>
      {locations.length === 0 ? (
        <p className="empty-state">No saved locations yet</p>
      ) : (
        <ul className="saved-list">
          {locations.map((location) => (
            <SavedItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
