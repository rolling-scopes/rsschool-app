import { fromPartial } from '@total-typescript/shoehorn';
import { act, renderHook } from '@testing-library/react';
import { OpportunitiesApi, ResumeDto } from '@client/api';
import { useResumeData } from './useResumeData';
import { AxiosResponse } from 'axios';

const mockGithubId = 'test';
const mockActualTime = 1_664_564_110_455;
const mockResumeData = {
  name: 'Test Student',
};

describe('useResumeData', () => {
  it('should return resume data', async () => {
    vi.spyOn(OpportunitiesApi.prototype, 'getResume').mockImplementation(() =>
      Promise.resolve({
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {},
        data: fromPartial<ResumeDto>(mockResumeData),
      } as AxiosResponse<ResumeDto>),
    );
    const { result } = renderHook(() => useResumeData({ githubId: mockGithubId, actualTime: mockActualTime }));
    await act(async () => undefined);
    expect(result.current[0]).toBe(mockResumeData);
  });

  it('should return null in case of 404 error', async () => {
    vi.spyOn(OpportunitiesApi.prototype, 'getResume').mockImplementation(() =>
      Promise.reject(
        Object.assign(new Error('Not Found'), {
          response: {
            status: 404,
            statusText: 'Not Found',
            headers: {},
            config: {},
          },
        }),
      ),
    );
    const { result } = renderHook(() => useResumeData({ githubId: mockGithubId, actualTime: mockActualTime }));
    await act(async () => undefined);
    expect(result.current[0]).toBe(null);
  });

  it('should throw error in case of unexpected error', async () => {
    const mockErrorResponse = {
      response: {
        status: 500,
        statusText: 'Internal Server Error',
        headers: {},
        config: {},
      },
    };
    vi.spyOn(OpportunitiesApi.prototype, 'getResume').mockImplementation(() => Promise.reject(mockErrorResponse));
    const { result } = renderHook(() => useResumeData({ githubId: mockGithubId, actualTime: mockActualTime }));
    await act(async () => undefined);
    expect(result.current[1]).toBe(mockErrorResponse);
  });
});
