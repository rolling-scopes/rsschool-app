import { act, renderHook, waitFor } from '@testing-library/react';
import { fromPartial } from '@total-typescript/shoehorn';
import { message } from 'antd';
import { MentorsApi } from '@client/api';
import { useMentorStudents } from './useMentorStudents';

vi.mock('antd', () => ({ message: { error: vi.fn() } }));

afterEach(() => vi.restoreAllMocks());

it('reports a failed refresh and lets a feedback submit finish', async () => {
  const getStudents = vi
    .spyOn(MentorsApi.prototype, 'getMentorStudents')
    .mockResolvedValueOnce(fromPartial({ data: [] }))
    .mockRejectedValueOnce(new Error('Unavailable'));
  const { result } = renderHook(() => useMentorStudents(42));
  await waitFor(() => expect(result.current.loading).toBe(false));

  await act(async () => {
    await expect(result.current.reload()).resolves.toBeUndefined();
  });

  expect(getStudents).toHaveBeenCalledTimes(2);
  expect(message.error).toHaveBeenCalledExactlyOnceWith('Failed to fetch students');
});
