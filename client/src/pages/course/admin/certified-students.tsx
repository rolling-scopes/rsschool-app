import { SessionProvider } from '@client/modules/Course/contexts';
import { CourseRole } from '@client/services/models';

export default function CourseAdminCertifiedStudentsRoute() {
  return (
    <SessionProvider allowedRoles={[CourseRole.Manager, CourseRole.Supervisor]}>Certified Students</SessionProvider>
  );
}
