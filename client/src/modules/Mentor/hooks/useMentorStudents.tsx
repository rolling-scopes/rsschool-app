import { message } from 'antd';
import { MentorsApi } from '@client/api';
import { useRequest } from 'ahooks';

const service = new MentorsApi();

export function useMentorStudents(mentorId: number | null) {
  const {
    data: students = [],
    loading,
    refreshAsync,
  } = useRequest(
    async () => {
      if (!mentorId) {
        return [];
      }
      const { data } = await service.getMentorStudents(mentorId);
      return data ?? [];
    },
    { ready: !!mentorId, refreshDeps: [mentorId], onError: () => message.error('Failed to fetch students') },
  );
  return { students, loading, reload: refreshAsync };
}
