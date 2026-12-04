import isNil from 'lodash/isNil';
import { ParsedUrlQuery } from 'node:querystring';
import { onlyDefined } from './onlyDefined';

export const getQueryParams = (
  queryParams: { [key: string]: string | string[] | null | undefined },
  initialQueryParams: ParsedUrlQuery = {},
): ParsedUrlQuery => {
  const entries = Object.entries(queryParams).flatMap(([key, value]) => {
    if (isNil(value) || value === '') {
      return [];
    }
    if (Array.isArray(value)) {
      const joined = value.map(element => element.trim()).join(',');
      return joined ? [[key, joined]] : [];
    }
    return [[key, value.trim()]];
  });
  return { ...initialQueryParams, ...Object.fromEntries(entries) };
};

export const getQueryString = (params = {}): string => {
  const queryParams = new URLSearchParams({
    ...(onlyDefined(params) as object),
  });
  const queryString = queryParams.toString();
  return queryString && `?${queryString}`;
};
