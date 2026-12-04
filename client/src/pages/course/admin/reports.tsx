import { AdminPageLayout } from '@client/shared/components/PageLayout';
import { SessionProvider, useActiveCourseContext } from '@client/modules/Course/contexts';
import { CourseRole } from '@client/services/models';
import ExpelledStudentsStats from '@client/modules/CourseManagement/components/ExpelledStudentsStats';

function Page() {
  const { courses, course } = useActiveCourseContext();

  return (
    <AdminPageLayout loading={false} showCourseName courses={courses}>
      <ExpelledStudentsStats courseId={course?.id} />
    </AdminPageLayout>
  );
}

export default function CourseAdminReportsRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Manager, CourseRole.Supervisor]}>
      <Page />
    </SessionProvider>
  );
}
