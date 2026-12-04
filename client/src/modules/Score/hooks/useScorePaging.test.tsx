import { fromPartial } from '@total-typescript/shoehorn';
import { renderHook } from '@testing-library/react';
import { act } from 'react';
import type { NextRouter } from 'next/router';
import type { CourseService } from '@client/services/course';
import { useScorePaging } from './useScorePaging';

function makeRouter(query: NextRouter['query'] = {}): NextRouter {
  return fromPartial<NextRouter>({
    query,
    pathname: '/score',
    push: vi.fn(),
  });
}

function makeCourseService(score: unknown) {
  return fromPartial<CourseService>({
    getCourseScore: vi.fn().mockResolvedValue(score),
  });
}

const scorePage = {
  content: [{ githubId: 'alice', totalScore: 90 }],
  pagination: { current: 1, pageSize: 100, total: 1, totalPages: 1 },
};

const pagination = { current: 1, pageSize: 100 };

describe('useScorePaging', () => {
  it('requests the course score with merged filters/activeOnly and the resolved sort field', async () => {
    const router = makeRouter();
    const courseService = makeCourseService(scorePage);
    const { result } = renderHook(() => useScorePaging(router, courseService, true));

    let response: unknown;
    await act(async () => {
      response = await result.current[0](
        pagination,
        { githubId: ['alice'], name: undefined, cityName: undefined, 'mentor.githubId': undefined },
        { columnKey: 'totalScore', order: 'descend' },
      );
    });

    expect(courseService.getCourseScore).toHaveBeenCalledWith(
      pagination,
      expect.objectContaining({ githubId: ['alice'], activeOnly: true }),
      { field: 'totalScore', order: 'descend' },
    );
    expect(response).toEqual({ content: scorePage.content, pagination: scorePage.pagination });
  });

  it('defaults the sort field to "rank" when no column sorter is present', async () => {
    const router = makeRouter();
    const courseService = makeCourseService(scorePage);
    const { result } = renderHook(() => useScorePaging(router, courseService, false));

    await act(async () => {
      await result.current[0](pagination, {}, {});
    });

    expect(courseService.getCourseScore).toHaveBeenCalledWith(
      pagination,
      expect.objectContaining({ activeOnly: false }),
      { field: 'rank', order: 'ascend' },
    );
  });

  it('pushes the filter values onto the router query (shallow) before fetching', async () => {
    const router = makeRouter({ tab: 'active' });
    const courseService = makeCourseService(scorePage);
    const { result } = renderHook(() => useScorePaging(router, courseService, true));

    await act(async () => {
      await result.current[0](
        pagination,
        { githubId: ['bob'], cityName: ['Minsk'], name: undefined, 'mentor.githubId': undefined },
        {},
      );
    });

    expect(router.push).toHaveBeenCalledWith(
      expect.objectContaining({
        pathname: '/score',
        query: expect.objectContaining({ tab: 'active', githubId: 'bob', cityName: 'Minsk' }),
      }),
      undefined,
      { shallow: true },
    );
  });

  it('preserves the mentor filter in the URL and API request while sorting by mentor', async () => {
    const router = makeRouter();
    const courseService = makeCourseService(scorePage);
    const { result } = renderHook(() => useScorePaging(router, courseService, true));

    await result.current[0](
      pagination,
      { 'mentor.githubId': ['mentor1'] },
      { columnKey: 'mentor.githubId', order: 'descend' },
    );

    expect(router.push).toHaveBeenCalledWith(
      { pathname: '/score', query: { 'mentor.githubId': 'mentor1' } },
      undefined,
      { shallow: true },
    );
    expect(courseService.getCourseScore).toHaveBeenCalledWith(
      pagination,
      { 'mentor.githubId': ['mentor1'], activeOnly: true },
      { field: 'mentor', order: 'descend' },
    );
  });
});
