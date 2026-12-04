import { CourseTaskStatus, COURSE_TASK_STATUSES } from '@client/modules/AutoTest/types';
import { tabRenderer } from '@client/components/TabsWithCounter/renderers';

export const tabsRenderer = (statuses: CourseTaskStatus[], activeTab?: string) => {
  return COURSE_TASK_STATUSES.map(current => {
    const { key, value } = current;

    const newItem = {
      label: value,
      key,
      count: statuses.filter(el => el === key).length || 0,
    };
    return newItem;
  }).map(item => tabRenderer(item, activeTab));
};
