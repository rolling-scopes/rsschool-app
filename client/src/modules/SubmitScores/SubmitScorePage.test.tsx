import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ReactNode, createContext } from 'react';
import { SubmitScorePage } from '@client/pages/course/submit-scores';

// --- Mocks -----------------------------------------------------------------

vi.mock('next/config', () => ({ default: () => ({}) }));

// Provide a real React context for SessionContext so `useContext(SessionContext)` in the
// component returns our test session via the context's default value — without
// monkey-patching React.useContext globally (which would also affect antd's internals).
vi.mock('@client/modules/Course/contexts', () => ({
  SessionProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
  SessionContext: createContext({ id: 1, isAdmin: true, courses: { 42: { roles: ['manager'] } } }),
  useActiveCourseContext: () => ({ course: { id: 42, name: 'Test Course' } }),
}));

vi.mock('@client/domain/user', () => ({
  isCourseManager: () => true,
}));

const { getCourseTasks } = vi.hoisted(() => ({
  getCourseTasks: vi.fn().mockResolvedValue({
    data: [
      {
        id: 1,
        name: 'Task A',
        studentStartDate: '2024-01-01',
        studentEndDate: '2024-12-31',
        taskOwner: null,
        maxScore: 100,
      },
      {
        id: 2,
        name: 'Task B',
        studentStartDate: '2024-01-01',
        studentEndDate: '2024-12-31',
        taskOwner: null,
        maxScore: 50,
      },
    ],
  }),
}));

function MockCoursesTasksApi() {
  return { getCourseTasks };
}

vi.mock('@client/api', () => ({
  CoursesTasksApi: MockCoursesTasksApi,
}));

function MockCourseService() {
  return {
    postMultipleScores: vi.fn().mockResolvedValue([]),
    searchStudents: vi.fn().mockResolvedValue([]),
  };
}

vi.mock('@client/services/course', () => ({
  CourseService: MockCourseService,
}));

vi.mock('@client/shared/components/StudentSearch', () => ({
  StudentSearch: (props: { value?: string; onChange?: (v: string) => void }) => (
    <input data-testid="student-input" value={props.value ?? ''} onChange={e => props.onChange?.(e.target.value)} />
  ),
}));

// PageLayoutSimple may pull in heavy deps; replace with a passthrough.
vi.mock('@client/shared/components/PageLayout', () => ({
  PageLayoutSimple: ({ children, title }: { children: ReactNode; title: string }) => (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  ),
}));

// --- Tests -----------------------------------------------------------------

describe('<SubmitScorePage />', () => {
  beforeEach(() => vi.clearAllMocks());

  it('loads course tasks, shows CSV by default and switches to Manual Entry', async () => {
    render(<SubmitScorePage />);

    expect(screen.getByRole('heading', { name: /submit scores/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /upload csv/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /manual entry/i })).toBeInTheDocument();
    // Default tab — CSV.
    expect(screen.getByText(/uploading rules/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /select files/i })).toBeInTheDocument();

    await waitFor(() => expect(getCourseTasks).toHaveBeenCalledWith(42));

    fireEvent.click(screen.getByRole('tab', { name: /manual entry/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add row/i })).toBeInTheDocument();
    });
    // One initial row → one student input.
    expect(screen.getAllByTestId('student-input')).toHaveLength(1);
  });
});
