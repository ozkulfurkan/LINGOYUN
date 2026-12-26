import i18n from '@/i18n';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { goHome } from '@/lib/goHome';

import { ErrorScreen } from './ErrorScreen';

jest.mock('@/lib/goHome', () => ({ goHome: jest.fn() }));

it('offers a way out in the user’s language, without technical text', async () => {
  await i18n.changeLanguage('tr');
  const retry = jest.fn(() => Promise.resolve());
  await render(<ErrorScreen retry={retry} />);
  expect(screen.getByText('Küçük bir sorun oldu')).toBeTruthy();
  await fireEvent.press(screen.getByText('Tekrar dene'));
  expect(retry).toHaveBeenCalledTimes(1);
  expect(goHome).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByText('Ana sayfaya dön'));
  expect(goHome).toHaveBeenCalledTimes(1);
  expect(retry).toHaveBeenCalledTimes(2);
});
