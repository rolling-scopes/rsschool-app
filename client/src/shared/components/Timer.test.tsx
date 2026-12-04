import { act, render, screen } from '@testing-library/react';
import { Timer } from './Timer';

describe('Timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    act(() => vi.runOnlyPendingTimers());
    vi.useRealTimers();
  });

  it('renders the initial number of seconds', () => {
    render(<Timer seconds={5} onElapsed={vi.fn()} />);

    expect(screen.getByText('5 seconds')).toBeInTheDocument();
  });

  it('counts down once per second', () => {
    render(<Timer seconds={3} onElapsed={vi.fn()} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('2 seconds')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('1 seconds')).toBeInTheDocument();
  });

  it('calls onElapsed when the countdown reaches zero', () => {
    const onElapsed = vi.fn();
    render(<Timer seconds={1} onElapsed={onElapsed} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(screen.getByText('0 seconds')).toBeInTheDocument();
    expect(onElapsed).toHaveBeenCalledTimes(1);
  });

  it('calls onElapsed immediately when started with zero seconds', () => {
    const onElapsed = vi.fn();
    render(<Timer seconds={0} onElapsed={onElapsed} />);

    expect(onElapsed).toHaveBeenCalledTimes(1);
  });

  it('keeps ticking through callback changes and reports completion only once', () => {
    const original = vi.fn();
    const latest = vi.fn();
    const next = vi.fn();
    const { rerender } = render(<Timer seconds={1} onElapsed={original} />);

    act(() => vi.advanceTimersByTime(500));
    rerender(<Timer seconds={1} onElapsed={latest} />);
    act(() => vi.advanceTimersByTime(500));

    expect(screen.getByText('0 seconds')).toBeInTheDocument();
    expect(original).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledOnce();

    rerender(<Timer seconds={1} onElapsed={next} />);
    expect(next).not.toHaveBeenCalled();
  });

  it('resets the countdown when the seconds prop changes', () => {
    const { rerender } = render(<Timer seconds={2} onElapsed={vi.fn()} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('1 seconds')).toBeInTheDocument();

    rerender(<Timer seconds={9} onElapsed={vi.fn()} />);
    expect(screen.getByText('9 seconds')).toBeInTheDocument();
  });
});
