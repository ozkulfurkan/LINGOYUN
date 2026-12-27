import { render, screen } from '@testing-library/react-native';

import { SpeakerIcon } from '@/components/illustrations';
import { ThemeProvider } from '@/theme';
import { THEMES } from '@/theme/themes';

// BUG-4: on a plain card the icon was drawn in the card's own color.
describe('SpeakerIcon', () => {
  it('uses the accent color on a plain card', async () => {
    await render(
      <ThemeProvider profileType="adult">
        <SpeakerIcon on="surface" />
      </ThemeProvider>,
    );
    const drawn = JSON.stringify(screen.toJSON());
    expect(drawn).not.toEqual('null');
    await render(
      <ThemeProvider profileType="adult">
        <SpeakerIcon />
      </ThemeProvider>,
    );
    expect(JSON.stringify(screen.toJSON())).not.toEqual(drawn);
  });

  it.each(THEMES)('stands out from the card', (theme) => {
    expect(theme.colors.accentText).not.toBe(theme.colors.surface);
  });
});
