import { UserSearch, UserProps } from '@client/shared/components/UserSearch';
import { useCallback, useMemo } from 'react';
import { CourseService } from '@client/services/course';

type Props<Value> = UserProps<Value> & {
  courseId: number;
  onlyStudentsWithoutMentorShown?: boolean;
};

export function StudentSearch<Value = string>(props: Props<Value>) {
  const { courseId, ...otherProps } = props;
  const courseService = useMemo(() => new CourseService(courseId), [courseId]);
  const handleSearch = useCallback(
    async (value: string, onlyStudentsWithoutMentorShown = false) =>
      courseService.searchStudents(value, onlyStudentsWithoutMentorShown),
    [courseService],
  );

  return <UserSearch {...otherProps} searchFn={handleSearch} />;
}
