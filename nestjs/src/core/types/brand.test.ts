import { expectTypeOf } from 'vitest';
import { brandValue, type Brand } from './brand';

describe('Brand', () => {
  it('should preserve the primitive value and distinguish different brands', () => {
    const value = brandValue<number, 'ExampleId'>(42);

    expect(value).toBe(42);
    expectTypeOf(value).toEqualTypeOf<Brand<number, 'ExampleId'>>();
    expectTypeOf(value).toExtend<number>();
    expectTypeOf(value).not.toExtend<Brand<number, 'OtherId'>>();
    expectTypeOf<number>().not.toExtend<typeof value>();
  });
});
