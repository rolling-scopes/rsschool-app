import { render, screen, waitFor } from '@testing-library/react';
import { setupUser } from '@client/__tests__/setupUser';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/router';
import { CourseScheduleItemDtoStatusEnum } from '@client/api';
import { TasksStatsCard } from './TasksStatsCard';
import type { TaskStat } from './TasksStatsCard';

// Replace the dynamically-imported chart (ssr:false, @ant-design/plots) with a lightweight
// stub that exposes the onItemSelected callback as a clickable button per data item.
vi.mock('./TasksChart', () => ({
  default: ({
    data,
    onItemSelected,
  }: {
    data: { status: string; value: number }[];
    onItemSelected: (i: { status: string; value: number }) => void;
  }) => (
    <div data-testid="tasks-chart">
      {data.map(d => (
        <button type="button" key={d.status} onClick={() => onItemSelected(d)}>
          chart-{d.status}-{d.value}
        </button>
      ))}
    </div>
  ),
}));

vi.mock('next/dynamic', async () => {
  const { default: Chart } = await import('./TasksChart');
  return { default: () => Chart };
});

const replace = vi.fn();

function makeTask(status: CourseScheduleItemDtoStatusEnum, overrides: Partial<TaskStat> = {}): TaskStat {
  return {
    id: Math.random(),
    name: `Task ${status}`,
    status,
    score: 10,
    maxScore: 100,
    scoreWeight: 0.5,
    startDate: '2024-01-01T00:00:00.000Z',
    endDate: '2024-02-01T00:00:00.000Z',
    ...overrides,
  } as TaskStat;
}

function makeTasksByStatus() {
  return {
    [CourseScheduleItemDtoStatusEnum.Done]: [makeTask(CourseScheduleItemDtoStatusEnum.Done)],
    [CourseScheduleItemDtoStatusEnum.Available]: [makeTask(CourseScheduleItemDtoStatusEnum.Available)],
  } as Record<CourseScheduleItemDtoStatusEnum, TaskStat[]>;
}

describe('<TasksStatsCard />', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useRouter, { partial: true }).mockReturnValue({
      query: {},
      route: '/course/student/dashboard',
      replace,
    });
  });

  it('renders chart entries and updates the URL when one is selected', async () => {
    const user = setupUser();
    render(<TasksStatsCard tasksByStatus={makeTasksByStatus()} courseName="Course Y" />);

    expect(screen.getByText('Tasks Statistics')).toBeInTheDocument();
    expect(await screen.findByTestId('tasks-chart')).toBeInTheDocument();
    expect(screen.getByText(/chart-done-1/)).toBeInTheDocument();
    expect(screen.getByText(/chart-available-1/)).toBeInTheDocument();
    await user.click(await screen.findByText(/chart-done-1/));

    expect(replace).toHaveBeenCalledWith(expect.stringContaining('statType=done'));
  });

  it('opens the requested stats modal and clears the URL when dismissed', async () => {
    const user = setupUser();
    vi.mocked(useRouter, { partial: true }).mockReturnValue({
      query: { statType: CourseScheduleItemDtoStatusEnum.Done },
      route: '/course/student/dashboard',
      replace,
    });

    render(<TasksStatsCard tasksByStatus={makeTasksByStatus()} courseName="Course Y" />);

    expect(await screen.findByText('Course Y statistics')).toBeInTheDocument();
    expect(screen.getByText(/DONE TASKS/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /close/i }));

    await waitFor(() => {
      // updateUrl() with no statType -> replace called with a URL without statType.
      const lastCall = replace.mock.calls.at(-1)?.[0] as string;
      expect(lastCall).not.toContain('statType');
    });
  });

  it('ignores an unknown statType in the query', async () => {
    vi.mocked(useRouter, { partial: true }).mockReturnValue({
      query: { statType: 'not-a-real-status' },
      route: '/course/student/dashboard',
      replace,
    });

    render(<TasksStatsCard tasksByStatus={makeTasksByStatus()} courseName="Course Y" />);

    expect(await screen.findByTestId('tasks-chart')).toBeInTheDocument();
    expect(screen.queryByText('Course Y statistics')).not.toBeInTheDocument();
  });

  it('reopens a dismissed stats modal when navigation restores its URL', async () => {
    const user = setupUser();
    const router = { route: '/course/student/dashboard', replace };
    const query = { statType: CourseScheduleItemDtoStatusEnum.Done };
    vi.mocked(useRouter, { partial: true }).mockReturnValue({ ...router, query });
    const card = <TasksStatsCard tasksByStatus={makeTasksByStatus()} courseName="Course Y" />;
    const { rerender } = render(card);

    await user.click(await screen.findByRole('button', { name: /close/i }));
    vi.mocked(useRouter, { partial: true }).mockReturnValue({ ...router, query: {} });
    rerender(<TasksStatsCard tasksByStatus={makeTasksByStatus()} courseName="Course Y" />);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    vi.mocked(useRouter, { partial: true }).mockReturnValue({ ...router, query });
    rerender(<TasksStatsCard tasksByStatus={makeTasksByStatus()} courseName="Course Y" />);
    expect(await screen.findByRole('dialog')).toHaveTextContent(/done tasks/i);
  });
});
