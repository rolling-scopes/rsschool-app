import { screen, render, fireEvent } from '@testing-library/react';
import { Notification } from '.';
import { INFO_MESSAGE } from '@client/modules/Mentor/constants';
import { useLocalStorage } from 'react-use';

vi.mock('react-use', { spy: true });

describe('Notification', () => {
  it('should render alert', () => {
    render(<Notification />);

    expect(screen.getByText(INFO_MESSAGE)).toBeInTheDocument();
  });

  it('should not render alert when it was hide previously', () => {
    vi.mocked(useLocalStorage).mockReturnValueOnce([false, vi.fn(), vi.fn()]);
    render(<Notification />);

    expect(screen.queryByText(INFO_MESSAGE)).not.toBeInTheDocument();
  });

  it('should hide alert when close icon was clicked', () => {
    const setIsShowMock = vi.fn();
    vi.mocked(useLocalStorage).mockReturnValueOnce([true, setIsShowMock, vi.fn()]);
    render(<Notification />);

    const closeIcon = screen.getByRole('img', { name: 'close' });
    fireEvent.click(closeIcon);

    expect(setIsShowMock).toHaveBeenCalledWith(false);
  });
});
