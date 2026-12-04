import { CheckCircleTwoTone, PlayCircleTwoTone } from '@ant-design/icons';
import { getCourseIcon } from '@client/configs/course-icons';
import { Course } from '@client/services/models';
import { PublicSvgIcon } from '@client/shared/components/Icons/PublicSvgIcon';

export const CourseIcon = ({ course }: { course: Course }) => {
  if (course.completed) {
    return course.logo && getCourseIcon(course.logo) ? (
      <Logo url={getCourseIcon(course.logo)?.archived ?? ''} />
    ) : (
      <CheckCircleTwoTone style={{ display: 'inline' }} twoToneColor="#aaa" />
    );
  }
  return course.logo && getCourseIcon(course.logo) ? (
    <Logo url={getCourseIcon(course.logo)?.active ?? ''} />
  ) : (
    <PlayCircleTwoTone style={{ display: 'inline' }} />
  );
};

function Logo({ url }: { url: string }) {
  return <PublicSvgIcon src={url} size="16px" />;
}
