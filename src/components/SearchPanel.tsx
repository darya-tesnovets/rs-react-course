import { SearchBar } from './SearchBar';
import type { Units } from '../weatherTypes';

interface SearchPanelProps {
  loading: boolean;
  onSearch: (city: string, units: Units) => void;
}

export function SearchPanel({ loading, onSearch }: SearchPanelProps) {
  return (
    <section className="search-panel" aria-label="City search">
      <div className="panel-heading">
        <p className="eyebrow">Start here</p>
        <h2>Find a city</h2>
      </div>
      <SearchBar loading={loading} onSearch={onSearch} />
    </section>
  );
}
