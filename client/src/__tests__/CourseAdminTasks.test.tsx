import { fireEvent, render, screen } from '@testing-library/react';
import { fromPartial } from '@total-typescript/shoehorn';
import { CoursesTasksApi, CrossCheckStatusEnum } from '@client/api';
import CourseAdminTasksRoute from '@client/pages/course/admin/tasks';

vi.mock(import('@client/modules/Course/contexts'), async importOriginal => {
  const contexts = await importOriginal();
  return {
    ...contexts,
    SessionProvider: ({ children }: React.PropsWithChildren) => <>{children}</>,
    useActiveCourseContext: () =>
      fromPartial<ReturnType<typeof contexts.useActiveCourseContext>>({ course: { id: 42 }, courses: [] }),
  };
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('updates cross-check availability when the actions menu reopens after the deadline', async () => {
  vi.setSystemTime(new Date('2026-04-01T11:59:00Z'));
  vi.spyOn(CoursesTasksApi.prototype, 'getCourseTasksDetailed').mockResolvedValue(
    fromPartial({
      data: [
        {
          id: 10,
          name: 'Cross-check task',
          checker: 'crossCheck',
          studentEndDate: '2026-04-01T12:00:00Z',
          crossCheckStatus: CrossCheckStatusEnum.Distributed,
        },
      ],
    }),
  );

  render(<CourseAdminTasksRoute />);
  const more = await screen.findByRole('button', { name: /more/i });
  fireEvent.click(more);

  expect(await screen.findByRole('menuitem', { name: 'Cross-Check: Distribute' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  expect(screen.getByRole('menuitem', { name: 'Cross-Check: Complete' })).toHaveAttribute('aria-disabled', 'true');

  fireEvent.click(more);
  vi.setSystemTime(new Date('2026-04-01T12:01:00Z'));
  fireEvent.click(more);

  expect(await screen.findByRole('menuitem', { name: 'Cross-Check: Distribute' })).not.toHaveAttribute(
    'aria-disabled',
    'true',
  );
  expect(screen.getByRole('menuitem', { name: 'Cross-Check: Complete' })).not.toHaveAttribute('aria-disabled', 'true');
});
