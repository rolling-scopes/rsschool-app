import { fromPartial } from '@total-typescript/shoehorn';
import { fireEvent, render, screen } from '@testing-library/react';
import MentorStatsModal from '../MentorStatsModal';
import { MentorStats } from '@common/models';

describe('MentorStatsModal', () => {
  const stats = {
    courseLocationName: 'Minsk',
    courseName: 'RS 2018 Q1',
    students: [
      {
        githubId: 'alex',
        name: 'Alex Petrov',
        isExpelled: false,
        totalScore: 3453,
      },
      {
        githubId: 'vasya',
        name: 'Vasiliy Alexandrov',
        isExpelled: true,
        totalScore: 120,
      },
    ],
  };

  it('renders student statistics and calls onHide when closed', () => {
    const onHide = vi.fn();
    render(<MentorStatsModal stats={fromPartial<MentorStats>(stats)} isVisible={true} onHide={onHide} />);

    expect(screen.getByText('RS 2018 Q1 statistics')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Alex Petrov' })).toHaveAttribute('href', '/profile?githubId=alex');
    expect(screen.getByRole('link', { name: 'Vasiliy Alexandrov' })).toHaveAttribute('href', '/profile?githubId=vasya');

    expect(screen.getAllByText('Score:').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('3453')).toBeInTheDocument();
    expect(screen.getByText('120')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'alex' })).toHaveAttribute('href', 'https://github.com/alex');
    expect(screen.getByRole('link', { name: 'vasya' })).toHaveAttribute('href', 'https://github.com/vasya');

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onHide).toHaveBeenCalled();
  });
});
