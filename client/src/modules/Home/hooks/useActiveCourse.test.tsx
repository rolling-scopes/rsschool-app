import { renderHook, act } from '@testing-library/react';
import { ProfileCourseDto } from '@client/api';
import { useActiveCourse } from './useActiveCourse';
import { useLocalStorage } from 'react-use';

vi.mock('react-use', { spy: true });

describe('useActiveCourse', () => {
  const courses = [
    { id: 1, name: 'Course 1' },
    { id: 2, name: 'Course 2' },
    { id: 3, name: 'Course 3' },
  ] as ProfileCourseDto[];

  it('returns the first course by default and updates the active course', () => {
    const { result } = renderHook(() => useActiveCourse(courses));
    expect(result.current[0]).toEqual(courses[0]);

    act(() => {
      result.current[1](3);
    });
    expect(result.current[0]).toEqual(courses[2]);
  });

  it('should return the previously selected course when it is stored in local storage', () => {
    vi.mocked(useLocalStorage).mockReturnValueOnce(['2', vi.fn(), vi.fn()]);
    const { result } = renderHook(() => useActiveCourse(courses));
    expect(result.current[0]).toEqual(courses[1]);
  });
});
