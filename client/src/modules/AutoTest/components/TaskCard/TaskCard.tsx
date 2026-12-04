import { Button, Card, Col, Divider, Row, Tag, Tooltip, Typography } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getAutoTestTaskRoute } from '@client/services/routes';
import { TaskCardColumn, TaskDeadlineDate } from '..';
import { Course } from '@client/services/models';
import { useAttemptsMessage } from '@client/modules/AutoTest/hooks';
import { CourseTaskState, CourseTaskVerifications } from '@client/modules/AutoTest/types';

const { Title, Paragraph } = Typography;

export interface TaskCardProps {
  courseTask: CourseTaskVerifications;
  course: Course;
  isAvailableTab: boolean;
  onMarkAsDone: (taskId: number) => void;
}

function getStatusTag(state: CourseTaskState) {
  switch (state) {
    case CourseTaskState.Completed:
      return <Tag color="success">{state}</Tag>;
    case CourseTaskState.Missed:
      return <Tag color="error">{state}</Tag>;
    default:
      return <Tag color="default">{CourseTaskState.Uncompleted}</Tag>;
  }
}

function TaskCard({ courseTask, course, isAvailableTab, onMarkAsDone }: TaskCardProps) {
  const { id, name, studentStartDate, studentEndDate, verifications, state, descriptionUrl, publicAttributes } =
    courseTask;
  const { attemptsCount, explanation } = useAttemptsMessage(courseTask);
  const router = useRouter();

  const score = verifications?.[0]?.score ?? null;
  const isMinimumScoreDone = score !== null && score >= publicAttributes.tresholdPercentage;

  const columns = [
    {
      label: 'Status',
      value: getStatusTag(state),
    },
    {
      label: 'Attempts',
      value: Number.isFinite(attemptsCount) ? `${attemptsCount} left` : 'No limits',
    },
    {
      label: 'Score',
      value: score !== null ? score : <>&ndash;</>,
    },
  ];

  return (
    <Card
      title={
        <Title level={5} ellipsis={true}>
          {name}
        </Title>
      }
      extra={<TaskDeadlineDate startDate={studentStartDate} endDate={studentEndDate} state={state} />}
    >
      <Row gutter={[24, 24]}>
        <Col span={24}>
          <Paragraph
            ellipsis={{
              expandable: false,
              rows: 1,
            }}
          >
            Task:{' '}
            <Link href={descriptionUrl} target="_blank">
              {descriptionUrl}
            </Link>
          </Paragraph>
          <Paragraph
            ellipsis={{
              expandable: true,
              rows: 3,
              symbol: 'Read more',
            }}
          >
            {explanation}
          </Paragraph>
        </Col>
        <Col span={24}>
          <Row justify="space-between">
            <Col>
              <Button onClick={() => router.push(getAutoTestTaskRoute(course.alias, id))} type="primary">
                Open Task
              </Button>
            </Col>
            {isAvailableTab && (
              <Col>
                <Tooltip title="move to the 'Done' tab">
                  <Button type="primary" onClick={() => onMarkAsDone(id)} disabled={!isMinimumScoreDone}>
                    Done Task
                  </Button>
                </Tooltip>
              </Col>
            )}
          </Row>
        </Col>
      </Row>
      <Divider />
      <Row gutter={8}>
        {columns.map(item => (
          <Col flex="auto" key={item.label}>
            <TaskCardColumn {...item} />
          </Col>
        ))}
      </Row>
    </Card>
  );
}

export default TaskCard;
