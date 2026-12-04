import { DataSource, SelectQueryBuilder } from 'typeorm';
import { paginate } from './index';

const dataSource = new DataSource({ type: 'postgres' });

describe('paginate', () => {
  it.each([
    { name: 'first page', page: 1, limit: 3, total: 10, itemCount: 3, offset: 0, totalPages: 4 },
    { name: 'last page', page: 3, limit: 10, total: 21, itemCount: 1, offset: 20, totalPages: 3 },
    { name: 'exact division', page: 2, limit: 5, total: 10, itemCount: 5, offset: 5, totalPages: 2 },
    { name: 'zero page', page: 0, limit: 2, total: 5, itemCount: 2, offset: 0, totalPages: 3 },
    { name: 'negative page', page: -1, limit: 2, total: 5, itemCount: 2, offset: 0, totalPages: 3 },
    { name: 'empty results', page: 1, limit: 10, total: 0, itemCount: 0, offset: 0, totalPages: 0 },
    { name: 'single item per page', page: 1, limit: 1, total: 5, itemCount: 1, offset: 0, totalPages: 5 },
    { name: 'limit above total', page: 1, limit: 100, total: 2, itemCount: 2, offset: 0, totalPages: 1 },
  ])('sets the query and metadata for $name', async ({ page, limit, total, itemCount, offset, totalPages }) => {
    const items = Array.from({ length: itemCount }, (_, index) => ({
      id: offset + index + 1,
      profile: { name: `Student ${index + 1}` },
    }));
    const query = new SelectQueryBuilder<(typeof items)[number]>(dataSource);
    const take = vi.spyOn(query, 'take');
    const skip = vi.spyOn(query, 'skip');
    vi.spyOn(query, 'getManyAndCount').mockResolvedValue([items, total]);

    const result = await paginate(query, { page, limit });

    expect(take).toHaveBeenCalledExactlyOnceWith(limit);
    expect(skip).toHaveBeenCalledExactlyOnceWith(offset);
    expect(result).toEqual({ items, meta: { itemCount, total, current: page, pageSize: limit, totalPages } });
  });
});
