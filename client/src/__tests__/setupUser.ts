import { act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

type User = ReturnType<typeof userEvent.setup>;

export function setupUser(...options: Parameters<typeof userEvent.setup>): User {
  const user = userEvent.setup(...options);

  return new Proxy(user, {
    get(target, property: keyof User) {
      const value = target[property];
      if (typeof value !== 'function') {
        return value;
      }

      return async (...args: unknown[]) => {
        let result: unknown;
        await act(async () => {
          result = await (value as (...parameters: unknown[]) => Promise<void>).apply(target, args);
        });
        return result;
      };
    },
  });
}
