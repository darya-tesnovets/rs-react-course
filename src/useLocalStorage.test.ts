import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('uses an initial value and persists updates', () => {
    const { result } = renderHook(() => useLocalStorage('saved-locations', [] as string[]));

    expect(result.current[0]).toEqual([]);

    act(() => {
      result.current[1](['Minsk']);
    });

    expect(result.current[0]).toEqual(['Minsk']);
    expect(window.localStorage.getItem('saved-locations')).toBe('["Minsk"]');
  });

  it('reads an existing value', () => {
    window.localStorage.setItem('saved-locations', '["Warsaw"]');

    const { result } = renderHook(() => useLocalStorage('saved-locations', [] as string[]));

    expect(result.current[0]).toEqual(['Warsaw']);
  });

  it('falls back to the initial value for invalid JSON', () => {
    window.localStorage.setItem('saved-locations', '{invalid');

    const { result } = renderHook(() => useLocalStorage('saved-locations', ['fallback']));

    expect(result.current[0]).toEqual(['fallback']);
  });
});
