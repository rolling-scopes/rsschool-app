import { SessionProvider } from '@client/modules/Course/contexts';
import { Students } from '@client/modules/Mentor/pages/Students';
import { CourseRole } from '@client/services/models';

export default function CourseMentorStudentsRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Mentor]}>
      <Students />
    </SessionProvider>
  );
}
