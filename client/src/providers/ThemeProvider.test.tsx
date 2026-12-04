import { useContext } from 'react';
import { renderHook, render, screen, act, fireEvent } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { ThemeContext, ThemeProvider, AppTheme } from './ThemeProvider';

function setMatchMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const mql = {
    matches,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
    // legacy
    addListener: (cb: () => void) => listeners.add(cb),
    removeListener: (cb: () => void) => listeners.delete(cb),
    dispatch: () => listeners.forEach(cb => cb()),
  };
  window.matchMedia = vi.fn().mockReturnValue(mql) as typeof window.matchMedia;
  return mql;
}

function Consumer() {
  const { theme, themeChange, autoTheme, changeAutoTheme } = useContext(ThemeContext);
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="auto">{String(autoTheme)}</span>
      <button type="button" onClick={() => themeChange(AppTheme.Dark)}>
        set-dark
      </button>
      <button type="button" onClick={() => themeChange(AppTheme.Light)}>
        set-light
      </button>
      <button type="button" onClick={() => changeAutoTheme()}>
        toggle-auto
      </button>
    </div>
  );
}

describe('ThemeProvider', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.className = '';
    setMatchMedia(false);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('exposes safe no-op defaults when read without a provider', () => {
    const { result } = renderHook(() => useContext(ThemeContext));
    const ctx = result.current;
    expect(ctx?.theme).toBe(AppTheme.Light);
    expect(ctx?.autoTheme).toBe(true);
    // the default handlers are no-ops and must not throw
    expect(() => ctx?.themeChange(AppTheme.Dark)).not.toThrow();
    expect(() => ctx?.changeAutoTheme()).not.toThrow();
  });

  it('defaults to auto mode following the system (dark) when nothing is stored', () => {
    setMatchMedia(true);
    render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('auto')).toHaveTextContent('true');
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });

  it('themeChange applies and persists dark and light themes', () => {
    render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByText('set-dark'));
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    expect(document.body).toHaveClass(AppTheme.Dark);
    expect(document.body).not.toHaveClass(AppTheme.Light);
    expect(localStorage.getItem('app-theme')).toBe('dark');
    expect(screen.getByTestId('auto')).toHaveTextContent('false');

    fireEvent.click(screen.getByText('set-light'));

    expect(screen.getByTestId('theme')).toHaveTextContent('light');
    expect(document.body).toHaveClass(AppTheme.Light);
    expect(document.body).not.toHaveClass(AppTheme.Dark);
    expect(localStorage.getItem('app-theme')).toBe('light');
  });

  it('enables auto mode for a legacy stored "auto" value and follows system (dark)', () => {
    // "auto" is no longer written to storage, but users upgraded from the old build may still
    // have it. It is not a valid AppTheme, so it falls through to the auto (follow-system) branch.
    localStorage.setItem('app-theme', 'auto');
    setMatchMedia(true);
    render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('auto')).toHaveTextContent('true');
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
    // the stale legacy value is cleared so auto mode stays represented by the absence of the key
    expect(localStorage.getItem('app-theme')).toBeNull();
  });

  it('restores a stored theme and toggles auto mode on and off', () => {
    localStorage.setItem('app-theme', AppTheme.Dark);
    setMatchMedia(false);
    render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('auto')).toHaveTextContent('false');
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');

    fireEvent.click(screen.getByText('toggle-auto'));

    expect(screen.getByTestId('auto')).toHaveTextContent('true');
    expect(localStorage.getItem('app-theme')).toBeNull();
    expect(screen.getByTestId('theme')).toHaveTextContent('light');

    fireEvent.click(screen.getByText('toggle-auto'));
    expect(screen.getByTestId('auto')).toHaveTextContent('false');
  });

  it.each([
    { preference: AppTheme.Dark, systemDark: false },
    { preference: AppTheme.Light, systemDark: true },
  ])('preserves a saved $preference theme through hydration', ({ preference, systemDark }) => {
    localStorage.setItem('app-theme', preference);
    setMatchMedia(systemDark);
    const view = (
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>
    );
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = renderToString(view);

    render(view, { container, hydrate: true });

    expect(localStorage.getItem('app-theme')).toBe(preference);
    expect(screen.getByTestId('theme')).toHaveTextContent(preference);
    expect(screen.getByTestId('auto')).toHaveTextContent('false');
  });

  it('responds to system theme changes while auto mode is active', () => {
    // Nothing stored → auto mode is on by default and subscribed to the media query.
    const mql = setMatchMedia(false);
    render(
      <ThemeProvider>
        <Consumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('auto')).toHaveTextContent('true');
    expect(screen.getByTestId('theme')).toHaveTextContent('light');

    act(() => {
      mql.matches = true;
      mql.dispatch();
    });
    expect(screen.getByTestId('theme')).toHaveTextContent('dark');
  });
});
