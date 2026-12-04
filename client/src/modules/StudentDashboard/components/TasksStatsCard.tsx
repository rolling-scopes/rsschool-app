import { CourseScheduleItemDto, CourseScheduleItemDtoStatusEnum } from '@client/api';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useMemo, useState } from 'react';
import { getQueryString } from '@client/shared/utils/queryParams-utils';
import CommonCard from './CommonDashboardCard';
import { TasksStatsModal } from './TasksStatsModal';

const TasksChart = dynamic(() => import('./TasksChart'), { ssr: false });

export type TaskStat = CourseScheduleItemDto & { comment?: string; githubPrUri?: string };

type Props = {
  tasksByStatus: Record<CourseScheduleItemDtoStatusEnum, TaskStat[]>;
  courseName: string;
};

export function TasksStatsCard(props: Props) {
  const [dismissed, setDismissed] = useState<string | null>(null);

  const { courseName, tasksByStatus } = props;

  const router = useRouter();
  const queryStatType = typeof router.query.statType === 'string' ? router.query.statType : null;

  if (dismissed !== null && dismissed !== queryStatType) {
    setDismissed(null);
  }

  const selectedStatus = Object.values(CourseScheduleItemDtoStatusEnum).find(
    status => status === queryStatType && status !== dismissed,
  );

  function updateUrl(statType?: string) {
    const query = { ...router.query };
    if (statType) {
      query.statType = statType;
    } else {
      delete query.statType;
    }
    const url = `${router.route}${getQueryString(query)}`;
    router.replace(url);
  }

  const hideTasksStatsModal = () => {
    setDismissed(queryStatType);
    updateUrl();
  };

  const chartData = useMemo(
    () =>
      Object.entries(tasksByStatus).map(([status, tasks]) => {
        return {
          value: tasks.length,
          status,
        };
      }),
    [tasksByStatus],
  );

  return (
    <>
      <TasksStatsModal
        courseName={courseName}
        tableName={`${selectedStatus} tasks`}
        tasks={selectedStatus ? tasksByStatus[selectedStatus] : []}
        isVisible={!!selectedStatus}
        onHide={hideTasksStatsModal}
      />
      <CommonCard
        title="Tasks Statistics"
        content={
          <div style={{ height: '220px' }}>
            <TasksChart
              data={chartData}
              onItemSelected={data => {
                setDismissed(null);
                updateUrl(data.status);
              }}
            />
          </div>
        }
      />
    </>
  );
}
