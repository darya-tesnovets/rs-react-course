import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('keeps search disabled for an empty or whitespace-only city', async () => {
    const user = userEvent.setup();
    render(<SearchBar loading={false} onSearch={vi.fn()} />);

    const searchButton = screen.getByRole('button', { name: 'Search' });
    expect(searchButton).toBeDisabled();

    await user.type(screen.getByRole('searchbox', { name: 'City' }), '   ');

    expect(searchButton).toBeDisabled();
  });

  it('disables search and shows a loading label while loading', async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    const { rerender } = render(<SearchBar loading={false} onSearch={onSearch} />);

    await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Minsk');
    expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled();

    rerender(<SearchBar loading onSearch={onSearch} />);

    expect(screen.getByRole('button', { name: 'Searching…' })).toBeDisabled();
    expect(onSearch).not.toHaveBeenCalled();
  });
});
