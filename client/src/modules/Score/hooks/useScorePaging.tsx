import { NextRouter } from 'next/router';
import { ParsedUrlQuery } from 'node:querystring';
import { useCallback } from 'react';
import { CourseService } from '@client/services/course';
import { getQueryParams } from '@client/shared/utils/queryParams-utils';
import { IPaginationInfo } from '@client/shared/utils/pagination';
import { ScoreTableSort, ScoreTableFilters } from './types';

export function useScorePaging(router: NextRouter, courseService: CourseService, activeOnly: boolean) {
  const { githubId, name, ['mentor.githubId']: mentor, cityName, ...currentQuery } = router.query;

  const setQueryParams = useCallback(
    (query: ParsedUrlQuery) => {
      router.push({ pathname: router.pathname, query }, undefined, { shallow: true });
    },
    [router],
  );

  const getCourseScore = useCallback(
    async (pagination: IPaginationInfo, filters: Omit<ScoreTableFilters, 'activeOnly'>, sort: ScoreTableSort) => {
      const { cityName, ['mentor.githubId']: mentor, githubId, name } = filters;
      const newQueryParams = getQueryParams({ cityName, ['mentor.githubId']: mentor, githubId, name }, currentQuery);
      setQueryParams(newQueryParams);
      const field = sort.columnKey === 'mentor.githubId' ? 'mentor' : (sort.columnKey ?? 'rank');
      const courseScore = await courseService.getCourseScore(
        pagination,
        { ...filters, activeOnly },
        { field, order: sort.order ?? 'ascend' },
      );
      return { content: courseScore.content, pagination: courseScore.pagination };
    },
    [currentQuery, activeOnly, setQueryParams, courseService],
  );

  return [getCourseScore] as const;
}
