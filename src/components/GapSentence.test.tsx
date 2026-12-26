import '@/i18n';

import { render, screen } from '@testing-library/react-native';

import { ThemeProvider } from '@/theme';

import { GapSentence } from './GapSentence';

const show = (before: string, after: string, filled?: string) =>
  render(
    <ThemeProvider profileType="adult">
      <GapSentence before={before} after={after} filled={filled} />
    </ThemeProvider>,
  );

/** The library turns line breaks into spaces unless told not to. */
const KEEP_LINES = { normalizer: (text: string) => text };

describe('GapSentence (BUG-3)', () => {
  it('draws the gap with characters, not with spaces iOS leaves blank', async () => {
    await show('', ' the heavy traffic, we arrived on time.');
    expect(screen.getByText(/^_{5,}$/)).toBeTruthy();
  });

  it('puts each speaker on a line and joins an ending to its word', async () => {
    await show('A: This bag is heavy. B: I ', ' carry it for you.', "'ll");
    expect(screen.getByText(/^A: This bag is heavy\.\nB: I/, KEEP_LINES)).toBeTruthy();
    expect(screen.getByLabelText("A: This bag is heavy. B: I'll carry it for you.")).toBeTruthy();
  });
});
