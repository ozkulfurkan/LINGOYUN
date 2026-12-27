import * as Sentry from '@sentry/react-native';

import { ANONYMOUS_USER } from '@/lib/monitoring';

jest.mock('@sentry/react-native', () => ({
  init: jest.fn(),
  setUser: jest.fn(),
  wrap: (component: unknown) => component,
  wrapExpoRouterErrorBoundary: (component: unknown) => component,
}));

// BUG-6: without a user, native reports carry an id of the installation.
it('sets one shared user right after Sentry starts', () => {
  jest.requireActual('@/app/_layout');
  expect(Sentry.setUser).toHaveBeenCalledWith(ANONYMOUS_USER);
  const [init] = jest.mocked(Sentry.init).mock.invocationCallOrder;
  const [setUser] = jest.mocked(Sentry.setUser).mock.invocationCallOrder;
  expect(init).toBeLessThan(setUser);
});
